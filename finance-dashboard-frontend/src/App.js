import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

// ✅ Charts
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
} from "chart.js";

import { Pie, Bar } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

function App() {
  const API = "http://localhost:5000";

  // ✅ States
  const [summary, setSummary] = useState({});
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    amount: "",
    type: "income",
    category: "",
    date: "",
    notes: ""
  });

  const [filter, setFilter] = useState({
    type: "",
    category: "",
    date: ""
  });

  // ✅ Fetch data
  useEffect(() => {
    fetchSummary();
    fetchRecords();
  }, []);

  const fetchSummary = async () => {
    const res = await axios.get(`${API}/api/records/summary`, {
      headers: { role: "admin" }
    });
    setSummary(res.data);
  };

  const fetchRecords = async () => {
    let url = `${API}/api/records?`;

    if (filter.type) url += `type=${filter.type}&`;
    if (filter.category) url += `category=${filter.category}&`;
    if (filter.date) url += `date=${filter.date}`;

    const res = await axios.get(url, {
      headers: { role: "admin" }
    });

    setRecords(res.data);
  };

  // ✅ Handle form
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ Add / Update
  const addRecord = async () => {
    if (loading) return;

    setLoading(true);

    if (editId) {
      await axios.put(`${API}/api/records/${editId}`, form, {
        headers: { role: "admin" }
      });
      setEditId(null);
    } else {
      await axios.post(`${API}/api/records`, form, {
        headers: { role: "admin" }
      });
    }

    fetchRecords();
    fetchSummary();

    setForm({
      amount: "",
      type: "income",
      category: "",
      date: "",
      notes: ""
    });

    setLoading(false);
  };

  // ✅ Delete
  const deleteRecord = async (id) => {
    await axios.delete(`${API}/api/records/${id}`, {
      headers: { role: "admin" }
    });

    fetchRecords();
    fetchSummary();
  };

  // ✅ Charts Data
  const pieData = {
    labels: summary.categoryTotals
      ? Object.keys(summary.categoryTotals)
      : [],
    datasets: [
      {
        data: summary.categoryTotals
          ? Object.values(summary.categoryTotals)
          : []
      }
    ]
  };

  const barData = {
    labels: ["Income", "Expense"],
    datasets: [
      {
        label: "Amount",
        data: [
          summary.totalIncome || 0,
          summary.totalExpense || 0
        ]
      }
    ]
  };

  return (
    <div className="container">
      <h1 className="title">💰 Finance Dashboard</h1>

      {/* Cards */}
      <div className="cards">
        <div className="card income">
          <h3>Income</h3>
          <p>₹{summary.totalIncome || 0}</p>
        </div>

        <div className="card expense">
          <h3>Expense</h3>
          <p>₹{summary.totalExpense || 0}</p>
        </div>

        <div className="card balance">
          <h3>Balance</h3>
          <p>₹{summary.balance || 0}</p>
        </div>
      </div>

      {/* Category */}
      <h2>📊 Category Breakdown</h2>
      {summary.categoryTotals &&
        Object.entries(summary.categoryTotals).map(([k, v]) => (
          <p key={k}>{k}: ₹{v}</p>
        ))}

      {/* Charts */}
      <h2>📊 Charts</h2>
      <div style={{ display: "flex", gap: "40px" }}>
        <div style={{ width: "300px" }}>
          <Pie data={pieData} />
        </div>
        <div style={{ width: "300px" }}>
          <Bar data={barData} />
        </div>
      </div>

      {/* Add */}
      <h2>➕ Add Record</h2>
      <div className="form">
        <input name="amount" placeholder="Amount" value={form.amount} onChange={handleChange} />
        <select name="type" value={form.type} onChange={handleChange}>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <input name="category" placeholder="Category" value={form.category} onChange={handleChange} />
        <input type="date" name="date" value={form.date} onChange={handleChange} />
        <input name="notes" placeholder="Notes" value={form.notes} onChange={handleChange} />
        <button onClick={addRecord}>
          {loading ? "..." : editId ? "Update" : "Add"}
        </button>
      </div>

      {/* Filter */}
      <h2>🔍 Filter</h2>
      <div className="form">
        <select onChange={(e) => setFilter({ ...filter, type: e.target.value })}>
          <option value="">All</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <input placeholder="Category" onChange={(e) => setFilter({ ...filter, category: e.target.value })} />
        <input type="date" onChange={(e) => setFilter({ ...filter, date: e.target.value })} />
        <button onClick={fetchRecords}>Apply</button>
      </div>

      {/* Records */}
      <h2>📄 Records</h2>

      <div className="records">
  {records.map((r) => (
    <div key={r._id} className="record">
      <p><b>₹{r.amount}</b> ({r.type})</p>
      <p>{r.category}</p>
      <p>{r.notes}</p>
      <p>{new Date(r.date).toLocaleDateString()}</p>

      {/* ✅ Buttons */}
      <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
        
        <button
          onClick={() => {
            setForm({
              amount: r.amount,
              type: r.type,
              category: r.category,
              date: r.date?.substring(0, 10),
              notes: r.notes || ""
            });
            setEditId(r._id);
          }}
          className="edit-btn"
        >
          Edit
        </button>

        <button
          onClick={() => deleteRecord(r._id)}
          className="delete-btn"
        >
          Delete
        </button>

      </div>
    </div>
  ))}
</div>

    </div>
  );
}

export default App;