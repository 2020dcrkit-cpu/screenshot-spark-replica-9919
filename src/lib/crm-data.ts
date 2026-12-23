// Types, sample data and pure rules for the placement CRM.
// All records here are fictional sample data, not real students or companies.

export const COURSES = [
  "Java Full Stack",
  "Python Full Stack",
  "Data Science",
  "DevOps & AWS",
  "Software Testing",
  "MERN Stack",
] as const;
export const CANDIDATE_TYPES = ["Fresher", "Experienced"] as const;
export const PLACEMENT_STATUSES = ["Not Started", "In Process", "Placed", "On Hold"] as const;
export const HR_RESPONSES = ["Pending", "Shortlisted", "Not Shortlisted"] as const;
export const INTERVIEW_MODES = ["In Person", "Online", "Telephonic"] as const;
export const ATTENDANCE = ["Attended", "Absent", "Not Confirmed", "Rescheduled"] as const;
export const RESULTS = ["Selected", "Rejected", "On Hold", "Pending"] as const;
export const OFFER_STATUSES = [
  "Offer Released",
  "Offer Accepted",
  "Joined",
  "Offer Declined",
] as const;
export const VACANCY_STATUSES = ["Open", "Closed"] as const;
export const FOLLOWUP_STATUSES = ["Pending", "Done"] as const;

export type Student = {
  id: string;
  name: string;
  mobile: string;
  email: string;
  course: string;
  skills: string;
  type: string;
  experience: string;
  resume: string;
  completionDate: string;
  placementStatus: string;
};
export type Company = {
  id: string;
  name: string;
  industry: string;
  location: string;
  hrName: string;
  hrPhone: string;
  hrEmail: string;
};
export type Vacancy = {
  id: string;
  companyId: string;
  role: string;
  skills: string;
  experience: string;
  salary: string;
  openings: string;
  postedDate: string;
  status: string;
};
/** One record per student-to-vacancy referral. A student can have many. */
export type Referral = {
  id: string;
  studentId: string;
  vacancyId: string;
  shortlistedDate: string;
  resumeSharedDate: string;
  hrResponse: string;
};
/** One record per interview round. Rounds are only ever added, never replaced. */
export type Interview = {
  id: string;
  referralId: string;
  round: number;
  date: string;
  time: string;
  mode: string;
  attendance: string;
  feedback: string;
  result: string;
  nextFollowUp: string;
  remarks: string;
};
export type Offer = {
  id: string;
  studentId: string;
  companyId: string;
  role: string;
  ctc: string;
  offerDate: string;
  joiningDate: string;
  status: string;
};
export type FollowUp = {
  id: string;
  contact: string;
  subject: string;
  dueDate: string;
  owner: string;
  status: string;
};
export type Settings = {
  instituteName: string;
  address: string;
  phone: string;
  email: string;
  officer: string;
};
export type Db = {
  students: Student[];
  companies: Company[];
  vacancies: Vacancy[];
  referrals: Referral[];
  interviews: Interview[];
  offers: Offer[];
  followUps: FollowUp[];
  settings: Settings;
};

const s = (
  n: number,
  name: string,
  course: string,
  skills: string,
  type: string,
  experience: string,
  completionDate: string,
  placementStatus: string,
): Student => ({
  id: `STU-${1000 + n}`,
  name,
  mobile: `90000 000${String(n).padStart(2, "0")}`,
  email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
  course,
  skills,
  type,
  experience,
  resume: `${name.replace(/\s+/g, "_")}_Resume.pdf`,
  completionDate,
  placementStatus,
});

const r = (
  n: number,
  student: number,
  vacancy: number,
  shortlistedDate: string,
  resumeSharedDate: string,
  hrResponse: string,
): Referral => ({
  id: `REF-${2000 + n}`,
  studentId: `STU-${1000 + student}`,
  vacancyId: `VAC-${100 + vacancy}`,
  shortlistedDate,
  resumeSharedDate,
  hrResponse,
});

const i = (
  n: number,
  referral: number,
  round: number,
  date: string,
  time: string,
  mode: string,
  attendance: string,
  result: string,
  feedback = "",
  nextFollowUp = "",
  remarks = "",
): Interview => ({
  id: `INT-${3000 + n}`,
  referralId: `REF-${2000 + referral}`,
  round,
  date,
  time,
  mode,
  attendance,
  feedback,
  result,
  nextFollowUp,
  remarks,
});

export const seedDb: Db = {
  students: [
    s(1, "Aarav Reddy", "Java Full Stack", "Java, Spring Boot, MySQL", "Fresher", "—", "2026-10-30", "Placed"),
    s(2, "Sneha Kulkarni", "Python Full Stack", "Python, Django, PostgreSQL", "Fresher", "—", "2026-11-15", "In Process"),
    s(3, "Rohit Varma", "Data Science", "Python, Pandas, Power BI", "Experienced", "2 years", "2026-10-10", "Placed"),
    s(4, "Priya Nair", "Software Testing", "Manual Testing, Selenium, JIRA", "Fresher", "—", "2026-11-20", "In Process"),
    s(5, "Karthik Goud", "DevOps & AWS", "AWS, Docker, Jenkins", "Experienced", "1 year", "2026-10-25", "Placed"),
    s(6, "Divya Sharma", "MERN Stack", "React, Node.js, MongoDB", "Fresher", "—", "2026-11-28", "In Process"),
    s(7, "Manoj Yadav", "Java Full Stack", "Java, Hibernate, HTML/CSS", "Fresher", "—", "2026-12-10", "Not Started"),
    s(8, "Anjali Rao", "Python Full Stack", "Python, Flask, REST APIs", "Fresher", "—", "2026-11-05", "Placed"),
    s(9, "Vikram Chary", "Data Science", "Python, SQL, Machine Learning", "Fresher", "—", "2026-11-30", "On Hold"),
    s(10, "Meghana Iyer", "MERN Stack", "React, Express, JavaScript", "Fresher", "—", "2026-12-05", "In Process"),
    s(11, "Sai Teja", "Java Full Stack", "Java, Spring Boot, Angular", "Fresher", "—", "2026-11-22", "In Process"),
    s(12, "Farah Khan", "Software Testing", "API Testing, Postman, Selenium", "Experienced", "3 years", "2026-12-12", "Not Started"),
  ],
  companies: [
    { id: "CMP-01", name: "Nimbus Soft Solutions", industry: "IT Services", location: "Hitech City, Hyderabad", hrName: "Lakshmi Prasad", hrPhone: "90000 11101", hrEmail: "hr@nimbussoft.example" },
    { id: "CMP-02", name: "Vertex Data Labs", industry: "Analytics", location: "Gachibowli, Hyderabad", hrName: "Arjun Menon", hrPhone: "90000 11102", hrEmail: "careers@vertexdata.example" },
    { id: "CMP-03", name: "BluePeak Technologies", industry: "Product", location: "Madhapur, Hyderabad", hrName: "Swathi Rao", hrPhone: "90000 11103", hrEmail: "talent@bluepeak.example" },
    { id: "CMP-04", name: "Orbitra Systems", industry: "Cloud & DevOps", location: "Kondapur, Hyderabad", hrName: "Naveen Kumar", hrPhone: "90000 11104", hrEmail: "hr@orbitra.example" },
    { id: "CMP-05", name: "Kaveri Digital", industry: "QA Services", location: "Begumpet, Hyderabad", hrName: "Deepa Joshi", hrPhone: "90000 11105", hrEmail: "hiring@kaveridigital.example" },
    { id: "CMP-06", name: "Zentrix Infotech", industry: "Web Development", location: "Ameerpet, Hyderabad", hrName: "Imran Sheikh", hrPhone: "90000 11106", hrEmail: "jobs@zentrix.example" },
  ],
  vacancies: [
    { id: "VAC-101", companyId: "CMP-01", role: "Junior Java Developer", skills: "Java, Spring Boot", experience: "0–1 year", salary: "₹3.6 – 4.5 LPA", openings: "4", postedDate: "2026-11-25", status: "Open" },
    { id: "VAC-102", companyId: "CMP-03", role: "Python Developer", skills: "Python, Django", experience: "0–2 years", salary: "₹4.0 – 5.0 LPA", openings: "3", postedDate: "2026-11-27", status: "Open" },
    { id: "VAC-103", companyId: "CMP-06", role: "Frontend Developer", skills: "React, JavaScript", experience: "0–1 year", salary: "₹3.0 – 4.0 LPA", openings: "2", postedDate: "2026-11-28", status: "Open" },
    { id: "VAC-104", companyId: "CMP-02", role: "Data Analyst", skills: "SQL, Python, Power BI", experience: "0–3 years", salary: "₹4.5 – 6.5 LPA", openings: "2", postedDate: "2026-11-29", status: "Open" },
    { id: "VAC-105", companyId: "CMP-05", role: "QA Test Engineer", skills: "Selenium, Manual Testing", experience: "0–3 years", salary: "₹3.2 – 5.0 LPA", openings: "5", postedDate: "2026-12-01", status: "Open" },
    { id: "VAC-106", companyId: "CMP-04", role: "DevOps Engineer", skills: "AWS, Docker, CI/CD", experience: "1–2 years", salary: "₹5.0 – 7.0 LPA", openings: "1", postedDate: "2026-12-01", status: "Closed" },
    { id: "VAC-107", companyId: "CMP-03", role: "MERN Stack Developer", skills: "React, Node.js, MongoDB", experience: "0–1 year", salary: "₹3.8 – 4.8 LPA", openings: "2", postedDate: "2026-12-04", status: "Open" },
    { id: "VAC-108", companyId: "CMP-01", role: "Support Engineer", skills: "SQL, Communication", experience: "0–1 year", salary: "₹2.8 – 3.5 LPA", openings: "6", postedDate: "2026-12-10", status: "Open" },
  ],
  referrals: [
    r(1, 1, 101 - 100, "2026-11-30", "2026-12-01", "Shortlisted"),
    r(2, 1, 3, "2026-12-01", "2026-12-02", "Not Shortlisted"),
    r(3, 2, 2, "2026-12-02", "2026-12-03", "Shortlisted"),
    r(4, 3, 4, "2026-12-02", "2026-12-03", "Shortlisted"),
    r(5, 4, 5, "2026-12-04", "2026-12-05", "Shortlisted"),
    r(6, 5, 6, "2026-12-04", "2026-12-05", "Shortlisted"),
    r(7, 6, 7, "2026-12-07", "2026-12-08", "Shortlisted"),
    r(8, 8, 2, "2026-12-07", "2026-12-08", "Shortlisted"),
    r(9, 9, 4, "2026-12-09", "2026-12-10", "Pending"),
    r(10, 10, 7, "2026-12-11", "2026-12-12", "Pending"),
    r(11, 11, 1, "2026-12-13", "2026-12-14", "Shortlisted"),
    r(12, 2, 8, "2026-12-14", "2026-12-15", "Pending"),
    r(13, 6, 3, "2026-12-15", "2026-12-16", "Shortlisted"),
    r(14, 4, 8, "2026-12-16", "2026-12-17", "Pending"),
    r(15, 7, 1, "2026-12-20", "", "Pending"),
    r(16, 12, 5, "2026-12-21", "", "Pending"),
  ],
  interviews: [
    i(1, 1, 1, "2026-12-05", "10:00", "In Person", "Attended", "Selected", "Good Java basics", "", "Cleared technical round, moved to HR round"),
    i(2, 1, 2, "2026-12-09", "11:30", "Online", "Attended", "Selected", "Strong in Spring Boot, confident", "", "Offer released"),
    i(3, 3, 1, "2026-12-08", "14:00", "Online", "Attended", "On Hold", "Needs to improve SQL", "2026-12-24", "HR will confirm second round"),
    i(4, 4, 1, "2026-12-07", "10:30", "In Person", "Attended", "Selected", "Good analytical skills"),
    i(5, 4, 2, "2026-12-11", "15:00", "In Person", "Attended", "Selected", "Cleared manager round", "", "Offer released"),
    i(6, 5, 1, "2026-12-10", "11:00", "Telephonic", "Absent", "Pending", "", "2026-12-24", "Student did not answer the call"),
    i(7, 5, 2, "2026-12-26", "11:00", "Telephonic", "Not Confirmed", "Pending", "", "", "Second attempt agreed with HR"),
    i(8, 6, 1, "2026-12-09", "12:00", "Online", "Attended", "Selected", "Hands-on with AWS"),
    i(9, 6, 2, "2026-12-13", "16:00", "In Person", "Attended", "Selected", "Good fit for the team", "", "Offer released"),
    i(10, 7, 1, "2026-12-12", "10:00", "Online", "Attended", "Rejected", "Weak in React fundamentals", "", "Advised extra practice sessions"),
    i(11, 8, 1, "2026-12-11", "14:30", "In Person", "Attended", "Selected", "Clear communication"),
    i(12, 8, 2, "2026-12-15", "11:00", "In Person", "Attended", "Selected", "Good coding test score", "", "Offer released"),
    i(13, 11, 1, "2026-12-18", "10:30", "In Person", "Attended", "On Hold", "Average in coding round", "2026-12-28", "Waiting for panel decision"),
    i(14, 13, 1, "2026-12-24", "10:00", "Online", "Not Confirmed", "Pending"),
    i(15, 3, 2, "2026-12-27", "14:30", "Online", "Rescheduled", "Pending", "", "", "Moved from 22 Dec at HR's request"),
    i(16, 11, 2, "2026-12-29", "11:00", "In Person", "Not Confirmed", "Pending"),
  ],
  offers: [
    { id: "OFF-401", studentId: "STU-1001", companyId: "CMP-01", role: "Junior Java Developer", ctc: "₹4.2 LPA", offerDate: "2026-12-12", joiningDate: "2027-01-04", status: "Offer Accepted" },
    { id: "OFF-402", studentId: "STU-1003", companyId: "CMP-02", role: "Data Analyst", ctc: "₹6.0 LPA", offerDate: "2026-12-14", joiningDate: "2026-12-21", status: "Joined" },
    { id: "OFF-403", studentId: "STU-1005", companyId: "CMP-04", role: "DevOps Engineer", ctc: "₹6.5 LPA", offerDate: "2026-12-15", joiningDate: "2026-12-22", status: "Joined" },
    { id: "OFF-404", studentId: "STU-1008", companyId: "CMP-03", role: "Python Developer", ctc: "₹4.6 LPA", offerDate: "2026-12-17", joiningDate: "2027-01-06", status: "Offer Released" },
  ],
  followUps: [
    { id: "FUP-501", contact: "Swathi Rao (BluePeak Technologies)", subject: "Second round date for Sneha Kulkarni", dueDate: "2026-12-24", owner: "Placement Officer", status: "Pending" },
    { id: "FUP-502", contact: "Priya Nair (Student)", subject: "Confirm availability for telephonic interview", dueDate: "2026-12-24", owner: "Placement Officer", status: "Pending" },
    { id: "FUP-503", contact: "Arjun Menon (Vertex Data Labs)", subject: "Response on Vikram Chary's profile", dueDate: "2026-12-26", owner: "Placement Coordinator", status: "Pending" },
    { id: "FUP-504", contact: "Lakshmi Prasad (Nimbus Soft Solutions)", subject: "Panel decision for Sai Teja", dueDate: "2026-12-28", owner: "Placement Officer", status: "Pending" },
    { id: "FUP-505", contact: "Anjali Rao (Student)", subject: "Collect signed offer letter", dueDate: "2026-12-20", owner: "Placement Coordinator", status: "Done" },
    { id: "FUP-506", contact: "Naveen Kumar (Orbitra Systems)", subject: "Joining confirmation for Karthik Goud", dueDate: "2026-12-22", owner: "Placement Officer", status: "Done" },
  ],
  settings: {
    instituteName: "SV InfoTech",
    address: "Dilsukhnagar, Hyderabad, Telangana, India",
    phone: "90000 00000",
    email: "placements@svinfotech.example",
    officer: "Placement Officer",
  },
};

/* ---------- helpers ---------- */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-05" -> "05 Dec 2026" (no time zones involved). */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso || "—";
  return `${d} ${MONTHS[Number(m) - 1] ?? m} ${y}`;
}

export function todayIso(): string {
  const now = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

export function nextId(prefix: string, ids: string[], start: number): string {
  let max = start - 1;
  for (const id of ids) {
    const n = Number(id.split("-")[1]);
    if (Number.isFinite(n) && n > max) max = n;
  }
  return `${prefix}-${max + 1}`;
}

export type ReferralRow = Referral & {
  studentName: string;
  course: string;
  companyId: string;
  companyName: string;
  role: string;
};
export type InterviewRow = Interview & {
  studentId: string;
  studentName: string;
  companyName: string;
  role: string;
};

export function referralRows(db: Db): ReferralRow[] {
  return db.referrals.map((ref) => {
    const student = db.students.find((x) => x.id === ref.studentId);
    const vacancy = db.vacancies.find((x) => x.id === ref.vacancyId);
    const company = db.companies.find((x) => x.id === vacancy?.companyId);
    return {
      ...ref,
      studentName: student?.name ?? "Unknown student",
      course: student?.course ?? "—",
      companyId: company?.id ?? "",
      companyName: company?.name ?? "Unknown company",
      role: vacancy?.role ?? "—",
    };
  });
}

export function interviewRows(db: Db): InterviewRow[] {
  const refs = new Map(referralRows(db).map((x) => [x.id, x]));
  return db.interviews.map((iv) => {
    const ref = refs.get(iv.referralId);
    return {
      ...iv,
      studentId: ref?.studentId ?? "",
      studentName: ref?.studentName ?? "Unknown student",
      companyName: ref?.companyName ?? "Unknown company",
      role: ref?.role ?? "—",
    };
  });
}

/* ---------- rules ---------- */

export type NewInterview = {
  referralId: string;
  date: string;
  time: string;
  mode: string;
  remarks?: string;
};

/**
 * Scheduling always adds a new interview record. Earlier rounds for the same
 * student and company are kept exactly as they were.
 */
export function addInterview(db: Db, input: NewInterview): Db {
  const previous = db.interviews.filter((x) => x.referralId === input.referralId);
  const record: Interview = {
    id: nextId("INT", db.interviews.map((x) => x.id), 3001),
    referralId: input.referralId,
    round: previous.length + 1,
    date: input.date,
    time: input.time,
    mode: input.mode,
    attendance: "Not Confirmed",
    feedback: "",
    result: "Pending",
    nextFollowUp: "",
    remarks: input.remarks ?? "",
  };
  return { ...db, interviews: [...db.interviews, record] };
}

export function updateInterview(db: Db, id: string, patch: Partial<Interview>): Db {
  return {
    ...db,
    interviews: db.interviews.map((x) => (x.id === id ? { ...x, ...patch, id: x.id } : x)),
  };
}

/** When an offer becomes "Joined", the student is marked as Placed. */
export function setOfferStatus(db: Db, offerId: string, status: string): Db {
  const offer = db.offers.find((x) => x.id === offerId);
  if (!offer) return db;
  return {
    ...db,
    offers: db.offers.map((x) => (x.id === offerId ? { ...x, status } : x)),
    students:
      status === "Joined"
        ? db.students.map((x) =>
            x.id === offer.studentId ? { ...x, placementStatus: "Placed" } : x,
          )
        : db.students,
  };
}

export function dashboardStats(db: Db) {
  const count = (key: "attendance" | "result", value: string) =>
    db.interviews.filter((x) => x[key] === value).length;
  return {
    totalStudents: db.students.length,
    profilesShared: db.referrals.filter((x) => x.resumeSharedDate !== "").length,
    interviewsScheduled: db.interviews.length,
    attended: count("attendance", "Attended"),
    absent: count("attendance", "Absent"),
    selected: count("result", "Selected"),
    rejected: count("result", "Rejected"),
    placed: db.students.filter((x) => x.placementStatus === "Placed").length,
  };
}
