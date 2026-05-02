import React, { useState, useEffect } from "react";
import axios from "axios";
import { Bar } from "react-chartjs-2";
import confetti from "canvas-confetti";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const api = axios.create({
  baseURL: "https://projmanagemnt-tool-app.onrender.com"
});

export default function App() {

  const [step, setStep] = useState("home");
  const [active, setActive] = useState("dashboard");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [tasks, setTasks] = useState([]);
  const [report, setReport] = useState([]);

  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assignedTo, setAssignedTo] = useState("");

  const [comments, setComments] = useState({});
  const [commentInput, setCommentInput] = useState({});

  const [quizIndex, setQuizIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [popup, setPopup] = useState("");
  const [showFinal, setShowFinal] = useState(false);

  const speak = (text) => {
    const msg = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(msg);
  };

  /* LOGIN */
  const login = () => {
    if (!username || !password) return alert("Enter username & password");
    setStep("app");
  };

  const logout = () => setStep("home");

  /* LOAD */
  const load = async () => {
    try {
      const res = await api.get("/tasks");
      setTasks(res.data);
    } catch {
      setTasks([]);
    }
  };

  useEffect(() => {
    if (step === "app") load();
  }, [step]);

  /* TASK FUNCTIONS */
  const addTask = async () => {
    if (!title) return;

    const newTask = {
      title,
      dueDate,
      assignedTo,
      assignedBy: username,
      status: "To Do"
    };

    try { await api.post("/tasks", newTask); } catch {}

    setTasks([...tasks, { ...newTask, _id: Date.now() }]);
    confetti();

    setTitle(""); setDueDate(""); setAssignedTo("");
  };

  const updateTask = (id, status) => {
    setTasks(tasks.map(t => t._id === id ? { ...t, status } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t._id !== id));
  };

  const editTask = (id) => {
    const t = prompt("Edit task");
    if (!t) return;
    setTasks(tasks.map(x => x._id === id ? { ...x, title: t } : x));
  };

  const addComment = (taskId) => {
    if (!commentInput[taskId]) return;

    setComments({
      ...comments,
      [taskId]: [...(comments[taskId] || []), commentInput[taskId]]
    });

    setCommentInput({ ...commentInput, [taskId]: "" });
  };

  /* REPORT + UPCOMING */
  const generateReport = () => {
    setReport(tasks);
    setActive("report");
  };

  const upcoming = tasks.filter(t => new Date(t.dueDate) > new Date());
  const dueTasks = tasks.filter(t => new Date(t.dueDate) < new Date());

  /* QUIZ (25) */
  const quiz = [
    { q:"HTML stands for?",a:"Hyper Text Markup Language",o:["High Tool Machine Language","Hyper Text Markup Language","Home Tool Markup"] },
    { q:"CSS is used for?",a:"Styling",o:["Database","Styling","Backend"] },
    { q:"JavaScript is?",a:"Programming Language",o:["Markup","Programming Language","Database"] },
    { q:"React is?",a:"Library",o:["Framework","Library","Language"] },
    { q:"useState is?",a:"Hook",o:["Class","Hook","API"] },
    { q:"MongoDB is?",a:"Database",o:["Language","Database","Framework"] },
    { q:"API means?",a:"Application Programming Interface",o:["App Program Internet","Application Programming Interface","None"] },
    { q:"HTTP stands for?",a:"Hyper Text Transfer Protocol",o:["High Transfer Text","Hyper Text Transfer Protocol","None"] },
    { q:"JSX is used in?",a:"React",o:["HTML","React","CSS"] },
    { q:"Node.js is?",a:"Runtime",o:["Library","Runtime","Framework"] },
    { q:"Git is?",a:"Version Control System",o:["IDE","Version Control System","OS"] },
    { q:"Flexbox is used for?",a:"Layout",o:["Database","Layout","Logic"] },
    { q:"Array stores?",a:"Multiple values",o:["One value","Multiple values","None"] },
    { q:"Function means?",a:"Reusable code",o:["Loop","Reusable code","Variable"] },
    { q:"Loop is used for?",a:"Repetition",o:["Stop","Repetition","Break"] },
    { q:"Frontend means?",a:"User Interface",o:["Server","User Interface","Database"] },
    { q:"Backend means?",a:"Server",o:["UI","Server","Design"] },
    { q:"SQL is used for?",a:"Database",o:["UI","Database","Design"] },
    { q:"JSON is?",a:"Data format",o:["Language","Data format","DB"] },
    { q:"Axios is used for?",a:"API calls",o:["UI","API calls","DB"] },
    { q:"Bug means?",a:"Error",o:["Feature","Error","Tool"] },
    { q:"Compile means?",a:"Convert code",o:["Delete","Convert code","Run"] },
    { q:"Deploy means?",a:"Publish app",o:["Delete","Publish app","Edit"] },
    { q:"UI means?",a:"User Interface",o:["User Input","User Interface","None"] },
    { q:"UX means?",a:"User Experience",o:["User Execute","User Experience","None"] }
  ];

  useEffect(() => {
    if (quizIndex === quiz.length && !showFinal) {
      confetti();
      setShowFinal(true);
    }
  }, [quizIndex, showFinal, quiz.length]);

  return (
    <>
      {/* HOME */}
      {step==="home" && (
        <div style={styles.home}>
          <h1 style={{fontSize:"60px"}}>🚀 TaskFlow Pro</h1>
          <p>Manage Projects Smarter • Faster • Better</p>
          <button style={styles.btn} onClick={()=>setStep("login")}>Get Started</button>
        </div>
      )}

      {/* LOGIN */}
      {step==="login" && (
        <div style={styles.loginBg}>
          <div style={styles.loginCard}>
            <input placeholder="Username" onChange={e=>setUsername(e.target.value)} />
            <input type="password" onChange={e=>setPassword(e.target.value)} />
            <button onClick={login}>Login</button>
          </div>
        </div>
      )}

      {/* APP */}
      {step==="app" && (
        <div style={{display:"flex"}}>

          <div style={styles.sidebar}>
            {["dashboard","tasks","upcoming","quiz","report"].map(i=>(
              <button className="hoverBtn" key={i} onClick={()=>setActive(i)}>{i}</button>
            ))}
            <button onClick={generateReport}>Report</button>
            <button onClick={logout}>Logout</button>
          </div>

          <div style={styles.main}>

            {/* DUE ALERT */}
            {dueTasks.length > 0 && (
              <div style={styles.alert}>⚠ {dueTasks.length} overdue tasks</div>
            )}

            {/* DASHBOARD */}
            {active==="dashboard" && (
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
              }}/>
            )}

            {/* TASKS */}
            {active==="tasks" && (
              <>
                <input placeholder="Task" onChange={e=>setTitle(e.target.value)} />
                <input type="date" onChange={e=>setDueDate(e.target.value)} />
                <input placeholder="Assign To" onChange={e=>setAssignedTo(e.target.value)} />
                <button onClick={addTask}>Add Task</button>

                {tasks.map(t=>(
                  <div key={t._id} className="hoverCard" style={styles.card}>
                    <h3>{t.title}</h3>
                    <p>By: {t.assignedBy}</p>
                    <p>To: {t.assignedTo}</p>
                    <p>Due: {t.dueDate}</p>

                    <button onClick={()=>updateTask(t._id,"In Progress")}>⏳</button>
                    <button onClick={()=>updateTask(t._id,"Done")}>✅</button>
                    <button onClick={()=>deleteTask(t._id)}>🗑</button>
                    <button onClick={()=>editTask(t._id)}>✏</button>

                    <input onChange={e=>setCommentInput({...commentInput,[t._id]:e.target.value})}/>
                    <button onClick={()=>addComment(t._id)}>Add</button>

                    {(comments[t._id]||[]).map((c,i)=><p key={i}>{c}</p>)}
                  </div>
                ))}
              </>
            )}

            {/* UPCOMING */}
            {active==="upcoming" && upcoming.map(t=>(
              <div key={t._id} className="hoverCard" style={styles.upcoming}>
                {t.title} - {t.dueDate}
              </div>
            ))}

            {/* REPORT */}
            {active==="report" && report.map(t=>(
              <div key={t._id} className="hoverCard" style={styles.report}>
                {t.title} - {t.status}
              </div>
            ))}

            {/* QUIZ */}
            {active==="quiz" && (
              <div style={styles.quizBox}>
                {quizIndex < quiz.length ? (
                  <>
                    <h2>{quiz[quizIndex].q}</h2>
                    {quiz[quizIndex].o.map((opt,i)=>(
                      <button key={i} className="quizBtn"
                        onClick={()=>{
                          if(opt===quiz[quizIndex].a){
                            setScore(score+1);
                            setPopup("Correct ✅");
                            speak("Correct");
                          } else {
                            setPopup("Wrong ❌");
                            speak("Wrong");
                          }

                          setTimeout(()=>{
                            setPopup("");
                            setQuizIndex(quizIndex+1);
                          },700);
                        }}>
                        {opt}
                      </button>
                    ))}
                    <h3>{popup}</h3>
                  </>
                ) : (
                  <div style={styles.final}>
                    <h1>Final Score: {score}/25</h1>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      )}

      <style>{`
        .hoverBtn:hover{ transform:scale(1.1); background:#000; color:#fff; }
        .hoverCard:hover{ transform:scale(1.03); box-shadow:0 0 10px #000; }
        .quizBtn{ display:block;margin:10px;padding:10px;background:#fff;border-radius:8px; }
        .quizBtn:hover{ background:#4da6ff;color:#fff; }
      `}</style>
    </>
  );
}

const styles={
  home:{height:"100vh",display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",background:"linear-gradient(135deg,#ff4d4d,#ffa500,#4caf50,#4da6ff)",color:"#fff"},
  btn:{padding:10,background:"#000",color:"#fff"},
  loginBg:{height:"100vh",display:"flex",justifyContent:"center",alignItems:"center",background:"linear-gradient(135deg,#6a11cb,#2575fc,#00c6ff)"},
  loginCard:{background:"#fff",padding:20},
  sidebar:{width:200,background:"#111",color:"#fff",padding:20},
  main:{flex:1,padding:20},
  alert:{background:"red",color:"#fff",padding:10,marginBottom:10},
  card:{padding:10,margin:10,background:"#eee"},
  upcoming:{background:"#e0f7fa",padding:10,margin:5},
  report:{background:"#ffe0e0",padding:10,margin:5},
  quizBox:{background:"linear-gradient(135deg,#ff9a9e,#fad0c4)",padding:20,borderRadius:10},
  final:{position:"fixed",top:0,left:0,width:"100%",height:"100%",background:"#000",color:"#fff",display:"flex",justifyContent:"center",alignItems:"center"}
};