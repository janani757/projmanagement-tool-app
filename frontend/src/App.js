 import React, { useState, useEffect } from "react";
import axios from "axios";
import { Bar } from "react-chartjs-2";
import { motion, AnimatePresence } from "framer-motion";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const api = axios.create({ baseURL: "http://localhost:5000" });

api.interceptors.request.use(config => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});

export default function App() {

  const [step, setStep] = useState("home");
  const [active, setActive] = useState("dashboard");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [tasks, setTasks] = useState([]);
  const [report, setReport] = useState(null);

  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assignedTo, setAssignedTo] = useState("");

  const [breakdownTaskId, setBreakdownTaskId] = useState(null);

  // ✅ COMMENTS
  const [comments, setComments] = useState({});
  const [commentInput, setCommentInput] = useState({});

  // 🔊 VOICE
  const speak = (text) => {
    const msg = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(msg);
  };

  // 🧠 QUIZ
  const [quizIndex, setQuizIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [popup, setPopup] = useState(null);

  const quiz = [
    { q: "HTML stands for?", a: "Hyper Text Markup Language", o: ["High Tool Machine Language","Hyper Text Markup Language","Home Tool Markup"] },
    { q: "CSS is used for?", a: "Styling", o: ["Database","Styling","Backend"] },
    { q: "JavaScript is?", a: "Programming Language", o: ["Markup","Programming Language","Database"] },
    { q: "React is?", a: "Library", o: ["Framework","Library","Language"] },
    { q: "useState is?", a: "Hook", o: ["Class","Hook","API"] },
    { q: "MongoDB is?", a: "Database", o: ["Language","Database","Framework"] },
    { q: "API means?", a: "Application Programming Interface", o: ["App Program Internet","Application Programming Interface","None"] },
    { q: "HTTP stands for?", a: "Hyper Text Transfer Protocol", o: ["High Transfer Text","Hyper Text Transfer Protocol","None"] },
    { q: "JSX is used in?", a: "React", o: ["HTML","React","CSS"] },
    { q: "Node.js is?", a: "Runtime", o: ["Library","Runtime","Framework"] },
    { q: "Git is?", a: "Version Control System", o: ["IDE","Version Control System","OS"] },
    { q: "Flexbox is used for?", a: "Layout", o: ["Database","Layout","Logic"] },
    { q: "Array stores?", a: "Multiple values", o: ["One value","Multiple values","None"] },
    { q: "Function means?", a: "Reusable code", o: ["Loop","Reusable code","Variable"] },
    { q: "Loop is used for?", a: "Repetition", o: ["Stop","Repetition","Break"] },
    { q: "Frontend means?", a: "User Interface", o: ["Server","User Interface","Database"] },
    { q: "Backend means?", a: "Server", o: ["UI","Server","Design"] },
    { q: "SQL is used for?", a: "Database", o: ["UI","Database","Design"] },
    { q: "JSON is?", a: "Data format", o: ["Language","Data format","DB"] },
    { q: "Axios is used for?", a: "API calls", o: ["UI","API calls","DB"] },
    { q: "Bug means?", a: "Error", o: ["Feature","Error","Tool"] },
    { q: "Compile means?", a: "Convert code", o: ["Delete","Convert code","Run"] },
    { q: "Deploy means?", a: "Publish app", o: ["Delete","Publish app","Edit"] },
    { q: "UI means?", a: "User Interface", o: ["User Input","User Interface","None"] },
    { q: "UX means?", a: "User Experience", o: ["User Execute","User Experience","None"] }
  ];

  /* LOGIN */
  const login = async () => {
    const res = await api.post("/login", { username, password });
    localStorage.setItem("token", res.data.token);
    setStep("app");
    speak("Login successful");
  };

  const logout = () => {
    localStorage.clear();
    setStep("home");
  };

  /* LOAD */
  const load = async () => {
    const res = await api.get("/tasks");
    setTasks(res.data);
  };

  useEffect(() => {
    if (step === "app") load();
  }, [step]);

  const generateReport = async () => {
    const res = await api.get("/report");
    setReport(res.data);
    setActive("report");
  };

  /* TASK CRUD */
  const addTask = async () => {
    await api.post("/tasks", {
      title,
      dueDate,
      assignedTo,
      assignedBy: username,
      status: "To Do"
    });
    load();
  };

  const updateTask = async (id, status) => {
    await api.put(`/tasks/${id}`, { status });
    load();
  };

  const deleteTask = async (id) => {
    await api.delete(`/tasks/${id}`);
    load();
  };

  const editTask = async (id) => {
    const t = prompt("Edit task");
    if (!t) return;
    await api.put(`/tasks/${id}`, { title: t });
    load();
  };

  // ✅ ADD COMMENT
  const addComment = (taskId) => {
    if (!commentInput[taskId]) return;
    setComments({
      ...comments,
      [taskId]: [...(comments[taskId] || []), commentInput[taskId]]
    });
    setCommentInput({ ...commentInput, [taskId]: "" });
  };

  return (
    <AnimatePresence>

      {/* HOME (UNCHANGED) */}
      {step === "home" && (
        <motion.div style={styles.home}>
          <h1 style={styles.title}>🚀 TaskFlow Pro</h1>
          <p>Manage Projects Smarter • Faster • Better</p>
          <motion.button whileHover={{ scale: 1.1 }} style={styles.btn} onClick={() => setStep("login")}>
            Get Started →
          </motion.button>
        </motion.div>
      )}

      {/* LOGIN */}
      {step === "login" && (
        <motion.div style={styles.loginBg}>
          <div style={styles.loginCard}>
            <h2>Login</h2>
            <input placeholder="Username" onChange={e => setUsername(e.target.value)} />
            <input type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />
            <button onClick={login}>Login</button>
          </div>
        </motion.div>
      )}

      {/* APP */}
      {step === "app" && (
        <div style={{ display: "flex" }}>

          <div style={styles.sidebar}>
            {["dashboard","tasks","upcoming","quiz"].map(i => (
              <button key={i} onClick={() => setActive(i)}>{i}</button>
            ))}
            <button onClick={generateReport}>Report</button>
            <button onClick={logout}>Logout</button>
          </div>

          <div style={styles.main}>

            {/* DASHBOARD */}
            {active === "dashboard" && (
              <Bar data={{
                labels:["To Do","In Progress","Done"],
                datasets:[{
                  data:[
                    tasks.filter(t=>t.status==="To Do").length,
                    tasks.filter(t=>t.status==="In Progress").length,
                    tasks.filter(t=>t.status==="Done").length
                  ],
                  backgroundColor:["#ff4d4d","#ffa500","#4caf50"]
                }]
              }} />
            )}

            {/* TASKS */}
            {active === "tasks" && (
              <>
                <input placeholder="Task" onChange={e=>setTitle(e.target.value)} />
                <input type="date" onChange={e=>setDueDate(e.target.value)} />
                <input placeholder="Assign To" onChange={e=>setAssignedTo(e.target.value)} />
                <button onClick={addTask}>Add Task</button>

                {tasks.map(t=>(
                  <motion.div key={t._id} style={styles.card} whileHover={{scale:1.05}}>
                    <h3>{t.title}</h3>
                    <p>Assigned By: {t.assignedBy}</p>
                    <p>Assigned To: {t.assignedTo}</p>
                    <p>Due: {t.dueDate}</p>

                    <button onClick={()=>updateTask(t._id,"In Progress")}>⏳</button>
                    <button onClick={()=>updateTask(t._id,"Done")}>✅</button>
                    <button onClick={()=>deleteTask(t._id)}>🗑</button>
                    <button onClick={()=>editTask(t._id)}>✏</button>

                    {/* COMMENTS */}
                    <div>
                      {(comments[t._id] || []).map((c,i)=>(
                        <p key={i}>💬 {c}</p>
                      ))}
                      <input
                        value={commentInput[t._id] || ""}
                        onChange={e=>setCommentInput({...commentInput,[t._id]:e.target.value})}
                      />
                      <button onClick={()=>addComment(t._id)}>Add Comment</button>
                    </div>

                  </motion.div>
                ))}
              </>
            )}

            {/* UPCOMING */}
            {active === "upcoming" && (
              tasks.filter(t=>new Date(t.dueDate)>new Date()).map(t=>(
                <motion.div key={t._id} style={styles.upcoming} whileHover={{scale:1.05}}>
                  {t.title}
                </motion.div>
              ))
            )}

            {/* REPORT (DETAILED + HOVER) */}
            {active === "report" && report && (
              <div style={styles.grid}>
                {[
                  {label:"Total",value:report.total,color:"#ff4d4d"},
                  {label:"Todo",value:report.todo,color:"#ffa500"},
                  {label:"Progress",value:report.inprogress,color:"#4da6ff"},
                  {label:"Done",value:report.done,color:"#4caf50"}
                ].map((r,i)=>(
                  <motion.div key={i}
                    whileHover={{scale:1.1}}
                    style={{background:r.color,color:"#fff",padding:20}}
                  >
                    <h3>{r.label}</h3>
                    <h2>{r.value}</h2>
                  </motion.div>
                ))}
              </div>
            )}

            {/* QUIZ (COLORED) */}
            {active === "quiz" && (
              <div style={styles.quizBox}>
                <h2>Quiz</h2>

                {quizIndex<quiz.length ? (
                  <>
                    <h3>{quiz[quizIndex].q}</h3>
                    {quiz[quizIndex].o.map((opt,i)=>(
                      <motion.button key={i}
                        whileHover={{scale:1.1}}
                        style={styles.quizBtn}
                        onClick={()=>{
                          if(opt===quiz[quizIndex].a){
                            setScore(score+1);
                            setPopup("correct");
                            speak("Correct");
                          }else{
                            setPopup("wrong");
                            speak("Wrong");
                          }
                          setTimeout(()=>{
                            setPopup(null);
                            setQuizIndex(quizIndex+1);
                          },1000);
                        }}>
                        {opt}
                      </motion.button>
                    ))}
                  </>
                ):(
                  <h2>Score: {score}/25</h2>
                )}

                {popup==="correct" && <div style={styles.green}>Correct</div>}
                {popup==="wrong" && <div style={styles.red}>Wrong</div>}
              </div>
            )}

          </div>
        </div>
      )}

    </AnimatePresence>
  );
}

/* STYLES */
const styles = {
  home:{height:"100vh",textAlign:"center",background:"linear-gradient(135deg,#ff4d4d,#ffa500,#4caf50,#4da6ff)",color:"#fff"},
  title:{fontSize:50},
  btn:{padding:10,background:"#000",color:"#fff"},
  loginBg:{height:"100vh",display:"flex",justifyContent:"center",alignItems:"center",background:"linear-gradient(135deg,#6a11cb,#2575fc,#00c6ff)"},
  loginCard:{background:"#fff",padding:20},
  sidebar:{width:200,background:"#111",color:"#fff",padding:20},
  main:{flex:1,padding:20},
  card:{padding:10,margin:10,background:"#eee"},
  upcoming:{background:"#2575fc",color:"#fff",margin:10,padding:10},
  grid:{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10},
  quizBox:{background:"linear-gradient(135deg,#ff9a9e,#fad0c4)",padding:20,borderRadius:10},
  quizBtn:{margin:10,padding:10},
  green:{background:"green",color:"#fff",padding:10,position:"fixed",top:20,right:20},
  red:{background:"red",color:"#fff",padding:10,position:"fixed",top:20,right:20}
};