import React, { useState, useEffect } from "react";
import axios from "axios";

function DynamicForm({ pageId, onSuccess, editData }) {
  const [form, setForm] = useState({});
  const [departments, setDepartments] = useState([]);
  const [editId, setEditId] = useState(null);

  // Prefill form when editData changes
  useEffect(() => {
    if (editData) {
      setForm(editData);
      setEditId(editData.id);   
    }
  }, [editData]);

  // Fetch departments (only for employees)
  useEffect(() => {
    if (pageId === "employee") {
      axios
        .get("http://localhost:3001/api/list/department")
        .then((res) => setDepartments(res.data))
        .catch((err) => console.error(err));
    }
  }, [pageId]);

  const handleChange = (field, value) => {
    if (field === "department_id") value = parseInt(value, 10) || null;
    setForm({ ...form, [field]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let payload = { ...form };

      // Fix date format
      if (payload.joining_date) {
        payload.joining_date = new Date(payload.joining_date).toISOString().split("T")[0];
      }

      if (editId) {
        await axios.put(`http://localhost:3001/api/update/${pageId}/${editId}`, payload);
        alert(" Updated successfully");
      } else {
        await axios.post(`http://localhost:3001/api/submit/${pageId}`, payload);
        alert(" Added successfully");
      }

      setForm({});
      setEditId(null);
      if (onSuccess) onSuccess(); // refresh table
    } catch (err) {
      console.error(err);
      alert(" Error: " + err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}  style={{ display: "grid", gap:6 }}>
      <h3>{pageId} Form</h3>

      {/* Name */}
      <div>
        <label>Name:</label>
        <input
          type="text"
          value={form.name || ""}
          onChange={(e) => handleChange("name", e.target.value)}
          required
        />
      </div>

      {pageId === "employee" && (
        <>
          <div>
            <label>Email:</label>
            <input
              type="email"
              value={form.email || ""}
              onChange={(e) => handleChange("email", e.target.value)}
              required
            />
          </div>

          <div>
            <label>Gender:</label>
            {["Male", "Female", "Other"].map((g) => (
              <label key={g} style={{ marginRight: "10px" }}>
                <input
                  type="radio"
                  name="gender"
                  value={g}
                  checked={form.gender === g}
                  onChange={(e) => handleChange("gender", e.target.value)}
                />
                {g}
              </label>
            ))}
          </div>

          <div>
            <label>Department:</label>
            <select
              value={form.department_id || ""}
              onChange={(e) => handleChange("department_id", e.target.value)}
              required
            >
              <option value="">-- Select Department --</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Joining Date:</label>
            <input
              type="date"
              value={
                form.joining_date
                  ? new Date(form.joining_date).toISOString().split("T")[0]
                  : ""
              }
              onChange={(e) => handleChange("joining_date", e.target.value)}
              required
            />
          </div>
        </>
      )}

      {/* Department-specific field */}
      {pageId === "department" && (
        <div>
          <label>Code:</label>
          <input
            type="text"
            value={form.code || ""}
            onChange={(e) => handleChange("code", e.target.value)}
            required
          />
        </div>
      )}

      <button type="submit" style={{width:"70px"}}>{editId ? "Update" : "Submit"}</button>
    </form>
  );
}

export default DynamicForm;