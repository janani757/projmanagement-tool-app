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

/* ✅ FIX: correct baseURL key */
const api = axios.create({
  baseURL: "https://projmanagemnt-tool-app.onrender.com"
});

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

  const [comments, setComments] = useState({});
  const [commentInput, setCommentInput] = useState({});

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

  const speak = (text) => {
    const msg = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(msg);
  };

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

      {/* HOME */}
      {step === "home" && (
        <motion.div style={styles.home}>
          <h1 style={styles.title}>🚀 TaskFlow Pro</h1>
          <p>Manage Projects Smarter • Faster • Better</p>
          <motion.button onClick={() => setStep("login")} style={styles.btn}>
            Get Started
          </motion.button>
        </motion.div>
      )}

      {/* LOGIN */}
      {step === "login" && (
        <motion.div style={styles.loginBg}>
          <div style={styles.loginCard}>
            <input placeholder="Username" onChange={e => setUsername(e.target.value)} />
            <input type="password" onChange={e => setPassword(e.target.value)} />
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

            {active === "tasks" && (
              <>
                <input onChange={e=>setTitle(e.target.value)} placeholder="Task" />
                <input type="date" onChange={e=>setDueDate(e.target.value)} />
                <input onChange={e=>setAssignedTo(e.target.value)} placeholder="Assign To" />
                <button onClick={addTask}>Add Task</button>

                {tasks.map(t=>(
                  <motion.div key={t._id} style={styles.card}>
                    <h3>{t.title}</h3>
                    <p>{t.assignedBy}</p>
                    <p>{t.assignedTo}</p>
                    <p>{t.dueDate}</p>

                    <button onClick={()=>updateTask(t._id,"In Progress")}>⏳</button>
                    <button onClick={()=>updateTask(t._id,"Done")}>✅</button>
                    <button onClick={()=>deleteTask(t._id)}>🗑</button>
                    <button onClick={()=>editTask(t._id)}>✏</button>
                  </motion.div>
                ))}
              </>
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
  loginBg:{height:"100vh",display:"flex",justifyContent:"center",alignItems:"center"},
  loginCard:{background:"#fff",padding:20},
  sidebar:{width:200,background:"#111",color:"#fff",padding:20},
  main:{flex:1,padding:20},
  card:{padding:10,margin:10,background:"#eee"}
};