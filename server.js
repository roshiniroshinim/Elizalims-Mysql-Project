const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();
app.use(cors());
app.use(express.json());

// MySQL Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root",  
  database: "assignment_db" 
});

db.connect((err) => {
  if (err) {
    console.error(" MySQL Connection Error:", err.message);
  } else {
    console.log("MySQL Connected!");
  }
});


// PAGES CRUD

app.get("/api/pages", (req, res) => {
  db.query("SELECT * FROM pages", (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

app.post("/api/pages", (req, res) => {
  const { page_id, page_name } = req.body;
  db.query(
    "INSERT INTO pages (page_id, page_name) VALUES (?, ?)",
    [page_id, page_name],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: result.insertId, ...req.body });
    }
  );
});

app.put("/api/pages/:id", (req, res) => {
  const { id } = req.params;
  const { page_id, page_name } = req.body;
  db.query(
    "UPDATE pages SET page_id=?, page_name=? WHERE id=?",
    [page_id, page_name, id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Page updated", id });
    }
  );
});

app.delete("/api/pages/:id", (req, res) => {
  db.query("DELETE FROM pages WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Page deleted" });
  });
});


//  FORM_FIELDS CRUD

app.get("/api/form-fields/all", (req, res) => {
  db.query("SELECT * FROM form_fields", (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

app.post("/api/form-fields", (req, res) => {
  const { page_id, field_code, field_name, is_mandatory, data_type, input_type, options_json } = req.body;
  db.query(
    `INSERT INTO form_fields (page_id, field_code, field_name, is_mandatory, data_type, input_type, options_json)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [page_id, field_code, field_name, is_mandatory, data_type, input_type, options_json],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: result.insertId, ...req.body });
    }
  );
});

app.put("/api/form-fields/:id", (req, res) => {
  const { id } = req.params;
  const { page_id, field_code, field_name, is_mandatory, data_type, input_type, options_json } = req.body;
  db.query(
    `UPDATE form_fields SET page_id=?, field_code=?, field_name=?, is_mandatory=?, data_type=?, input_type=?, options_json=? WHERE id=?`,
    [page_id, field_code, field_name, is_mandatory, data_type, input_type, options_json, id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Form field updated", id });
    }
  );
});

app.delete("/api/form-fields/:id", (req, res) => {
  db.query("DELETE FROM form_fields WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Form field deleted" });
  });
});


//  EMPLOYEE CRUD

app.get("/api/list/employee", (req, res) => {
  db.query("SELECT * FROM employees", (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

app.post("/api/submit/employee", (req, res) => {
  let { name, email, joining_date, department_id, gender } = req.body;
  if (joining_date) {
    joining_date = new Date(joining_date).toISOString().split("T")[0]; 
  }
  db.query(
    "INSERT INTO employees (name, email, joining_date, department_id, gender) VALUES (?, ?, ?, ?, ?)",
    [name, email, joining_date, department_id, gender],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: result.insertId, ...req.body });
    }
  );
});

app.put("/api/update/employee/:id", (req, res) => {
  const { id } = req.params;
  let { name, email, joining_date, department_id, gender } = req.body;
  if (joining_date) {
    joining_date = new Date(joining_date).toISOString().split("T")[0]; 
  }
  db.query(
    "UPDATE employees SET name=?, email=?, joining_date=?, department_id=?, gender=? WHERE id=?",
    [name, email, joining_date, department_id, gender, id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Employee updated", id });
    }
  );
});

app.delete("/api/delete/employee/:id", (req, res) => {
  db.query("DELETE FROM employees WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Employee deleted" });
  });
});


//DEPARTMENT CRUD

app.get("/api/list/department", (req, res) => {
  db.query("SELECT * FROM departments", (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

app.post("/api/submit/department", (req, res) => {
  const { name, code } = req.body;
  db.query("INSERT INTO departments (name, code) VALUES (?, ?)", [name, code], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: result.insertId, ...req.body });
  });
});

app.put("/api/update/department/:id", (req, res) => {
  const { id } = req.params;
  const { name, code } = req.body;
  db.query("UPDATE departments SET name=?, code=? WHERE id=?", [name, code, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Department updated", id });
  });
});

app.delete("/api/delete/department/:id", (req, res) => {
  db.query("DELETE FROM departments WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Department deleted" });
  });
});

// START SERVER

app.listen(3001, () => {
  console.log(" Server running on http://localhost:3001");
});
