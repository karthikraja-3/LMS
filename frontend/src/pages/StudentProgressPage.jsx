import { useEffect, useState } from "react";
import client from "../api/client.js";

const StudentProgressPage = () => {
  const [report, setReport] = useState(null);

  useEffect(() => {
    const load = async () => {
      const { data } = await client.get("/reports/student/me");
      setReport(data);
    };
    load();
  }, []);

  if (!report) return <div className="card">Loading...</div>;

  return (
    <div className="card">
      <h3>Academic Progress</h3>
      <p>Enrolled Courses: {report.totalEnrolledCourses}</p>
      <p>Total Submissions: {report.totalSubmissions}</p>
      <p>Average Score: {report.averageScore}</p>
      <h4>Submission History</h4>
      <div className="list">
        {report.submissions.map((s) => (
          <div key={s._id} className="list-item media-list-item">
            <div className="media-thumb">
              <img
                src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=320&q=80"
                alt="Submission visual"
                loading="lazy"
              />
            </div>
            <span>{s.assessment?.title}</span>
            <span>Status: {s.status} | Score: {s.score ?? "N/A"}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentProgressPage;
