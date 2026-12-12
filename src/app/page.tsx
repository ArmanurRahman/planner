"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import styles from "./page.module.css";
import { essentialResources, phases, studyWeeks } from "@/lib/study-plan";

const STORAGE_KEY = "llm-study-tracker-progress-v1";
const DAILY_GOAL_MINUTES = 60;

type DailyLog = {
  date: string;
  minutesStudied: number;
  notes: string;
};

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isDailyLog(value: unknown): value is DailyLog {
  if (typeof value !== "object" || value === null) return false;
  return "date" in value
    && typeof value.date === "string"
    && "minutesStudied" in value
    && typeof value.minutesStudied === "number"
    && "notes" in value
    && typeof value.notes === "string";
}

function taskId(week: number, index: number) {
  return `week-${week}-topic-${index}`;
}

function milestoneId(week: number) {
  return `week-${week}-milestone`;
}

const VALID_ITEM_IDS = new Set(
  studyWeeks.flatMap((week) => [
    ...week.topics.map((_, index) => taskId(week.week, index)),
    ...(week.milestone ? [milestoneId(week.week)] : []),
  ]),
);

function isStoredItemList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export default function Home() {
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());
  const [isReady, setIsReady] = useState(false);
  const [storageNotice, setStorageNotice] = useState<string | null>(null);
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);
  const [todayDate, setTodayDate] = useState("");
  const [selectedLogDate, setSelectedLogDate] = useState("");
  const [minutesInput, setMinutesInput] = useState(String(DAILY_GOAL_MINUTES));
  const [notesInput, setNotesInput] = useState("");
  const [dailyLogLoading, setDailyLogLoading] = useState(true);
  const [dailyLogSaving, setDailyLogSaving] = useState(false);
  const [dailyLogMessage, setDailyLogMessage] = useState<string | null>(null);
  const [dailyLogMessageError, setDailyLogMessageError] = useState(false);
  const [mongoStatus, setMongoStatus] = useState<"loading" | "connected" | "error">("loading");

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          let parsed: unknown;
          try {
            parsed = JSON.parse(saved);
          } catch {
            setStorageNotice("Saved progress is unreadable. Your new progress will start fresh.");
          }
          if (parsed !== undefined) {
            if (isStoredItemList(parsed)) {
              setCompletedItems(new Set(parsed.filter((item) => VALID_ITEM_IDS.has(item))));
            } else {
              setStorageNotice("Saved progress could not be read. Your new progress will start fresh.");
            }
          }
        }
      } catch {
        setStorageNotice("Browser storage is unavailable. Progress may not persist after you leave.");
      } finally {
        if (active) setIsReady(true);
      }
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const today = localDateKey(new Date());
    const dateTimer = window.setTimeout(() => {
      if (active) {
        setTodayDate(today);
        setSelectedLogDate(today);
      }
    }, 0);

    async function loadDailyLogs() {
      try {
        const response = await fetch("/api/study-log");
        if (!response.ok) throw new Error("Daily study logs could not be loaded.");
        const payload: unknown = await response.json();
        if (
          typeof payload !== "object"
          || payload === null
          || !("logs" in payload)
          || !Array.isArray(payload.logs)
          || !payload.logs.every(isDailyLog)
        ) {
          throw new Error("The daily study log response was invalid.");
        }
        if (active) {
          setDailyLogs(payload.logs);
          const todayLog = payload.logs.find((log) => log.date === today);
          if (todayLog) {
            setMinutesInput(String(todayLog.minutesStudied));
            setNotesInput(todayLog.notes);
          }
          setDailyLogMessage(null);
          setDailyLogMessageError(false);
          setMongoStatus("connected");
        }
      } catch {
        if (active) {
          setDailyLogMessage("MongoDB is unavailable. Add MONGODB_URI and check the connection to save daily logs.");
          setDailyLogMessageError(true);
          setMongoStatus("error");
        }
      } finally {
        if (active) setDailyLogLoading(false);
      }
    }

    void loadDailyLogs();
    return () => {
      active = false;
      window.clearTimeout(dateTimer);
    };
  }, []);

  const currentWeek = studyWeeks[selectedWeek - 1];
  const currentPhase = phases.find((phase) => phase.number === currentWeek.phase)!;
  const nextTopic = currentWeek.topics.find(
    (_, index) => !completedItems.has(taskId(currentWeek.week, index)),
  );
  const dailyLogsByDate = new Map(dailyLogs.map((log) => [log.date, log]));
  const recentDates = todayDate
    ? Array.from({ length: 7 }, (_, index) => {
      const date = new Date(`${todayDate}T12:00:00`);
      date.setDate(date.getDate() - (6 - index));
      return date;
    })
    : [];
  const recentLogs = recentDates.map((date) => ({
    date,
    log: dailyLogsByDate.get(localDateKey(date)),
  }));
  const loggedDaysThisWeek = recentLogs.filter(({ log }) => log && log.minutesStudied > 0).length;
  const minutesThisWeek = recentLogs.reduce((total, { log }) => total + (log?.minutesStudied ?? 0), 0);
  const selectedDayMinutes = dailyLogsByDate.get(selectedLogDate)?.minutesStudied ?? 0;

  const totalItems = useMemo(
    () => studyWeeks.reduce((total, week) => total + week.topics.length + Number(Boolean(week.milestone)), 0),
    [],
  );
  const completedCount = completedItems.size;
  const progressPercent = Math.round((completedCount / totalItems) * 100);
  const weekItemCount = currentWeek.topics.length + Number(Boolean(currentWeek.milestone));
  const weekCompletedCount = currentWeek.topics.reduce(
    (count, _, index) => count + Number(completedItems.has(taskId(currentWeek.week, index))),
    0,
  ) + Number(Boolean(currentWeek.milestone && completedItems.has(milestoneId(currentWeek.week))));
  const weekPercent = Math.round((weekCompletedCount / weekItemCount) * 100);
  const completedMilestones = studyWeeks.filter(
    (week) => week.milestone && completedItems.has(milestoneId(week.week)),
  ).length;

  function toggleItem(id: string) {
    const next = new Set(completedItems);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setCompletedItems(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    } catch {
      setStorageNotice("Progress could not be saved. Check your browser storage settings.");
    }
  }

  function selectLogDate(date: string) {
    setSelectedLogDate(date);
    const savedLog = dailyLogsByDate.get(date);
    setMinutesInput(savedLog ? String(savedLog.minutesStudied) : String(DAILY_GOAL_MINUTES));
    setNotesInput(savedLog?.notes ?? "");
    setDailyLogMessage(null);
    setDailyLogMessageError(false);
  }

  async function saveDailyLog(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDailyLogSaving(true);
    setDailyLogMessage(null);
    setDailyLogMessageError(false);

    try {
      const response = await fetch("/api/study-log", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: selectedLogDate,
          minutesStudied: Number(minutesInput),
          notes: notesInput,
        }),
      });
      const payload: unknown = await response.json();
      if (!response.ok || typeof payload !== "object" || payload === null || !("log" in payload) || !isDailyLog(payload.log)) {
        throw new Error("The daily study log could not be saved.");
      }

      const savedLog = payload.log;
      setDailyLogs((previous) => [
        savedLog,
        ...previous.filter((log) => log.date !== savedLog.date),
      ].sort((a, b) => b.date.localeCompare(a.date)));
      setDailyLogMessage("Daily session saved to MongoDB.");
      setMongoStatus("connected");
    } catch {
      setDailyLogMessage("Could not save this session to MongoDB. Check the connection and try again.");
      setDailyLogMessageError(true);
      setMongoStatus("error");
    } finally {
      setDailyLogSaving(false);
    }
  }

  return (
    <main className={styles.appShell}>
      <aside className={styles.sidebar} aria-label="Study plan navigation">
        <a className={styles.brand} href="#" aria-label="AI Study Tracker home">
          <span className={styles.brandMark}>A<span>I</span></span>
          <span className={styles.brandWords}>
            <strong>MODEL / MIND</strong>
            <small>YOUR LEARNING STUDIO</small>
          </span>
        </a>

        <div className={styles.overallProgress}>
          <div className={styles.progressHeading}>
            <span>YOUR PROGRESS</span>
            <strong>{isReady ? `${progressPercent}%` : "—"}</strong>
          </div>
          <div className={styles.progressTrack} aria-label={`${progressPercent}% of study plan complete`}>
            <span style={{ width: `${isReady ? progressPercent : 0}%` }} />
          </div>
          <p>{completedCount} of {totalItems} checkpoints complete</p>
        </div>

        <nav className={styles.phaseNavigation}>
          <span className={styles.navCaption}>THE 16-WEEK PATH</span>
          {phases.map((phase) => {
            const phaseWeeks = studyWeeks.filter((week) => week.phase === phase.number);
            const phaseIsActive = currentWeek.phase === phase.number;
            return (
              <div className={`${styles.phaseGroup} ${phaseIsActive ? styles.phaseGroupActive : ""}`} key={phase.number}>
                <button
                  type="button"
                  className={styles.phaseButton}
                  onClick={() => setSelectedWeek(phase.start)}
                  aria-current={phaseIsActive ? "step" : undefined}
                >
                  <span className={styles.phaseNumber}>{String(phase.number).padStart(2, "0")}</span>
                  <span className={styles.phaseLabel}>
                    <strong>{phase.title}</strong>
                    <small>WEEKS {phase.weeks}</small>
                  </span>
                  <span className={styles.phaseChevron} aria-hidden="true">›</span>
                </button>
                {phaseIsActive && (
                  <div className={styles.weekNavigation}>
                    {phaseWeeks.map((week) => {
                      const done = week.topics.every((_, index) => completedItems.has(taskId(week.week, index)))
                        && (!week.milestone || completedItems.has(milestoneId(week.week)));
                      return (
                        <button
                          type="button"
                          className={`${styles.weekButton} ${selectedWeek === week.week ? styles.weekButtonActive : ""}`}
                          key={week.week}
                          onClick={() => setSelectedWeek(week.week)}
                          aria-current={selectedWeek === week.week ? "page" : undefined}
                        >
                          <span className={styles.weekButtonNumber}>W{String(week.week).padStart(2, "0")}</span>
                          <span className={styles.weekButtonTitle}>{week.title}</span>
                          <span className={`${styles.weekDot} ${done ? styles.weekDotDone : ""}`} aria-label={done ? "Complete" : "In progress"} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          <span className={styles.saveIndicator} />
          <span>Saved on this device</span>
        </div>
      </aside>

      <div className={styles.workspace}>
        <header className={styles.topbar}>
          <div className={styles.breadcrumb}>
            <span>LEARNING PATH</span><span className={styles.breadcrumbSlash}>/</span><strong>LLM ENGINEERING</strong>
          </div>
          <div className={styles.selfPaced}><span /> SELF-PACED PROGRAM</div>
        </header>

        <div className={styles.content}>
          {storageNotice && (
            <div className={styles.storageNotice} role="status">
              <span>{storageNotice}</span>
              <button type="button" onClick={() => setStorageNotice(null)} aria-label="Dismiss storage notice">×</button>
            </div>
          )}

          <section className={styles.pageHeading}>
            <div>
              <p className={styles.eyebrow}>YOUR ROADMAP · 16 WEEKS · 1 HOUR/DAY</p>
              <h1>Build your way<br className={styles.mobileBreak} /> into language models.</h1>
              <p className={styles.headingDescription}>
                A hands-on path from the fundamentals to shipping an evaluated AI agent. One focused hour each day keeps the 16-week pace; use extra sessions for review, projects, or catch-up.
              </p>
            </div>
            <div className={styles.headingStamp} aria-label={`${phases.length} phases, ${studyWeeks.length} weeks`}>
              <span>5</span>
              <small>PHASES<br />16 WEEKS</small>
            </div>
          </section>

          <section className={styles.statsGrid} aria-label="Study plan summary">
            <article className={`${styles.statCard} ${styles.statProgress}`}>
              <div className={styles.statTopline}><span>OVERALL PROGRESS</span><span className={styles.statIcon}>↗</span></div>
              <div className={styles.statValue}>{isReady ? `${progressPercent}%` : "—"}</div>
              <div className={styles.statSubline}>{completedCount} checkpoints completed</div>
              <div className={styles.statProgressTrack}><span style={{ width: `${isReady ? progressPercent : 0}%` }} /></div>
            </article>
            <article className={styles.statCard}>
              <div className={styles.statTopline}><span>THIS WEEK</span><span className={styles.statIcon}>◷</span></div>
              <div className={styles.statValue}>{String(selectedWeek).padStart(2, "0")}<span className={styles.statDivider}>/ 16</span></div>
              <div className={styles.statSubline}>{weekCompletedCount} of {weekItemCount} checkpoints done</div>
              <div className={styles.statProgressTrack}><span style={{ width: `${weekPercent}%` }} /></div>
            </article>
            <article className={styles.statCard}>
              <div className={styles.statTopline}><span>PROJECT MILESTONES</span><span className={styles.statIcon}>✳</span></div>
              <div className={styles.statValue}>{completedMilestones}<span className={styles.statDivider}>/ 5</span></div>
              <div className={styles.statSubline}>From tokenizer to research agent</div>
              <div className={styles.milestoneDots} aria-label={`${completedMilestones} of 5 milestones complete`}>
                {studyWeeks.filter((week) => week.milestone).map((week) => (
                  <span key={week.week} className={completedItems.has(milestoneId(week.week)) ? styles.milestoneDotDone : ""} />
                ))}
              </div>
            </article>
          </section>

          <section className={styles.dailyTracker} aria-labelledby="daily-tracker-heading">
            <div className={styles.dailyTrackerHeading}>
              <div>
                <p className={styles.eyebrow}>YOUR DAILY PRACTICE</p>
                <h2 id="daily-tracker-heading">One focused hour, every day.</h2>
                <p>
                  {nextTopic ? `Suggested session: ${nextTopic}` : `Week ${selectedWeek} checkpoints are complete. Use today to review or build.`}
                </p>
              </div>
              <span className={`${styles.mongoStatus} ${mongoStatus === "error" ? styles.mongoStatusError : ""}`} role="status">
                <span />
                {mongoStatus === "loading" ? "CONNECTING" : mongoStatus === "error" ? "OFFLINE" : "MONGODB SYNC"}
              </span>
            </div>

            <div className={styles.dailyTrackerGrid}>
              <div className={styles.dailyLogCard}>
                <div className={styles.dailyGoalHeading}>
                  <div>
                    <span className={styles.cardKicker}>SELECTED DAY</span>
                    <strong>{selectedDayMinutes} <span>/ {DAILY_GOAL_MINUTES} min</span></strong>
                  </div>
                  <span className={styles.dailyGoalIcon}>◷</span>
                </div>
                <div className={styles.dailyGoalTrack} aria-label={`${Math.min(100, Math.round((selectedDayMinutes / DAILY_GOAL_MINUTES) * 100))}% of daily goal`}>
                  <span style={{ width: `${Math.min(100, Math.round((selectedDayMinutes / DAILY_GOAL_MINUTES) * 100))}%` }} />
                </div>
                <form className={styles.dailyLogForm} onSubmit={saveDailyLog}>
                  <label>
                    <span>Study date</span>
                    <input
                      type="date"
                      value={selectedLogDate}
                      max={todayDate}
                      onChange={(event) => selectLogDate(event.target.value)}
                      required
                    />
                  </label>
                  <label>
                    <span>Minutes studied</span>
                    <input
                      type="number"
                      min="1"
                      max="1440"
                      step="1"
                      value={minutesInput}
                      onChange={(event) => setMinutesInput(event.target.value)}
                      required
                    />
                  </label>
                  <label className={styles.dailyNotesField}>
                    <span>Notes or takeaway <small>(optional)</small></span>
                    <textarea
                      value={notesInput}
                      onChange={(event) => setNotesInput(event.target.value)}
                      maxLength={1000}
                      rows={3}
                      placeholder="What clicked today?"
                    />
                  </label>
                  <div className={styles.dailyLogActions}>
                    <button type="submit" disabled={dailyLogLoading || dailyLogSaving || !selectedLogDate}>
                      {dailyLogSaving ? "SAVING..." : "SAVE SESSION"}
                    </button>
                    {dailyLogMessage && (
                      <span className={dailyLogMessageError ? styles.dailyLogMessageError : ""} role="status">
                        {dailyLogMessage}
                      </span>
                    )}
                  </div>
                </form>
              </div>

              <aside className={styles.weeklyLogCard} aria-label="Recent study activity">
                <div className={styles.weeklyLogHeading}>
                  <div>
                    <span className={styles.cardKicker}>LAST 7 DAYS</span>
                    <strong>{Math.floor(minutesThisWeek / 60)}h {minutesThisWeek % 60}m</strong>
                  </div>
                  <span>{loggedDaysThisWeek}/7 days</span>
                </div>
                <div className={styles.weeklyLogList}>
                  {recentLogs.map(({ date, log }) => {
                    const dateKey = localDateKey(date);
                    return (
                      <button
                        type="button"
                        className={`${styles.weeklyLogDay} ${selectedLogDate === dateKey ? styles.weeklyLogDaySelected : ""}`}
                        key={dateKey}
                        onClick={() => selectLogDate(dateKey)}
                        aria-label={`${date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}: ${log?.minutesStudied ?? 0} minutes`}
                      >
                        <span>{date.toLocaleDateString(undefined, { weekday: "short" })}</span>
                        <span className={styles.weeklyLogBar}>
                          <span style={{ width: `${Math.min(100, Math.round(((log?.minutesStudied ?? 0) / DAILY_GOAL_MINUTES) * 100))}%` }} />
                        </span>
                        <strong>{log ? `${log.minutesStudied}m` : "—"}</strong>
                      </button>
                    );
                  })}
                </div>
                <p className={styles.weeklyLogNote}>A checkpoint is one focused session. The remaining days are yours for projects, review, or a breather.</p>
              </aside>
            </div>
          </section>

          <section className={styles.weekSection} aria-labelledby="week-heading">
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>PHASE {String(currentPhase.number).padStart(2, "0")} <span>/</span> {currentPhase.title.toUpperCase()}</p>
                <h2 id="week-heading">Week {String(currentWeek.week).padStart(2, "0")} <span className={styles.headingDash}>—</span> {currentWeek.title}</h2>
              </div>
              <div className={styles.weekControls}>
                <span className={styles.weekStatus}>
                  <span className={weekPercent === 100 ? styles.statusComplete : ""} />
                  {weekPercent === 100 ? "WEEK COMPLETE" : weekCompletedCount > 0 ? "IN PROGRESS" : "READY WHEN YOU ARE"}
                </span>
                {selectedWeek < studyWeeks.length && (
                  <button
                    className={styles.nextWeekButton}
                    type="button"
                    onClick={() => setSelectedWeek((week) => Math.min(week + 1, studyWeeks.length))}
                  >
                    NEXT WEEK <span aria-hidden="true">→</span>
                  </button>
                )}
              </div>
            </div>

            <p className={styles.weekFocus}>{currentWeek.focus}</p>

            <div className={styles.weekGrid}>
              <article className={styles.checklistCard}>
                <div className={styles.cardHeader}>
                  <div>
                    <p className={styles.cardKicker}>THE WORK</p>
                    <h3>Learning checkpoints</h3>
                  </div>
                  <span className={styles.checkpointCount}>{weekCompletedCount}/{weekItemCount}</span>
                </div>
                <div className={styles.checkpointList}>
                  {currentWeek.topics.map((topic, index) => {
                    const id = taskId(currentWeek.week, index);
                    const checked = completedItems.has(id);
                    return (
                      <button
                        type="button"
                        key={id}
                        className={`${styles.checkpoint} ${checked ? styles.checkpointDone : ""}`}
                        onClick={() => toggleItem(id)}
                        aria-pressed={checked}
                        disabled={!isReady}
                      >
                        <span className={styles.checkbox} aria-hidden="true">{checked ? "✓" : ""}</span>
                        <span className={styles.checkpointText}>{topic}</span>
                        <span className={styles.checkpointArrow} aria-hidden="true">↗</span>
                      </button>
                    );
                  })}
                </div>
                <div className={styles.checklistFooter}>
                  <span className={styles.footerSparkle}>✳</span>
                  <span>One checkpoint at a time. Your progress saves automatically.</span>
                </div>
              </article>

              <aside className={styles.milestoneCard} aria-label={currentWeek.milestone ? "Weekly milestone" : "Weekly focus"}>
                <div className={styles.milestoneCardTop}>
                  <span className={styles.milestoneIcon}>✳</span>
                  <span className={styles.cardKicker}>{currentWeek.milestone ? "MILESTONE PROJECT" : "WEEKLY INTENTION"}</span>
                </div>
                {currentWeek.milestone ? (
                  <>
                    <p className={styles.milestoneWeek}>WEEK {String(currentWeek.week).padStart(2, "0")} DELIVERABLE</p>
                    <h3>{currentWeek.milestone.title}</h3>
                    <p className={styles.milestoneDescription}>{currentWeek.milestone.description}</p>
                    <button
                      type="button"
                      className={`${styles.milestoneToggle} ${completedItems.has(milestoneId(currentWeek.week)) ? styles.milestoneToggleDone : ""}`}
                      onClick={() => toggleItem(milestoneId(currentWeek.week))}
                      aria-pressed={completedItems.has(milestoneId(currentWeek.week))}
                      disabled={!isReady}
                    >
                      <span className={styles.milestoneCheckbox}>
                        {completedItems.has(milestoneId(currentWeek.week)) ? "✓" : ""}
                      </span>
                      {completedItems.has(milestoneId(currentWeek.week)) ? "MILESTONE COMPLETE" : "MARK AS COMPLETE"}
                    </button>
                  </>
                ) : (
                  <>
                    <p className={styles.milestoneWeek}>A SMALL STEP, EVERY SESSION</p>
                    <h3>Stay curious.<br />Keep building.</h3>
                    <p className={styles.milestoneDescription}>{currentWeek.focus}</p>
                    <div className={styles.focusRule}><span /> The next milestone is week {studyWeeks.find((week) => week.week > currentWeek.week && week.milestone)?.week ?? 16}.</div>
                  </>
                )}
                <div className={styles.milestoneDecoration} aria-hidden="true">M<span>/</span>M</div>
              </aside>
            </div>
          </section>

          <section className={styles.resourcesSection} aria-labelledby="resources-heading">
            <div className={styles.resourcesHeading}>
              <div>
                <p className={styles.eyebrow}>A FEW GOOD REFERENCES</p>
                <h2 id="resources-heading">Keep learning.</h2>
              </div>
              <span className={styles.resourcesNote}>A reading shelf for the whole journey</span>
            </div>
            <div className={styles.resourceGroups}>
              {essentialResources.map((group) => (
                <article className={styles.resourceGroup} key={group.category}>
                  <h3>{group.category}</h3>
                  <div className={styles.resourceList}>
                    {group.items.map((item) => (
                      <a className={styles.resourceLink} href={item.url} key={item.title} target="_blank" rel="noreferrer">
                        <span className={styles.resourceLinkCopy}>
                          <strong>{item.title}</strong>
                          <small>{item.detail}</small>
                        </span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <footer className={styles.pageFooter}>
            <span>MODEL / MIND <span className={styles.footerDivider}>·</span> YOUR AI ENGINEERING JOURNEY</span>
            <span>PROGRESS IS STORED LOCALLY IN YOUR BROWSER</span>
          </footer>
        </div>
      </div>
    </main>
  );
}
