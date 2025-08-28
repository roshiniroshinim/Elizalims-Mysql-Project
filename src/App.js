import React, { useEffect, useState } from "react";
import axios from "axios";
import DynamicForm from "./DynamicForm";
import DynamicTable from "./DynamicTable";
import PagesManager from "./PagesManager";
import FormFieldsManager from "./FormFieldsManager";
import { Button } from "@mui/material";

function App() {
  const [pages, setPages] = useState([]);
  const [activePage, setActivePage] = useState("");
  const [refresh, setRefresh] = useState(false);
  const [editData, setEditData] = useState(null); 

  useEffect(() => {
  //Backend 
    axios
      .get("http://localhost:3001/api/pages")
      .then((res) => {
        setPages(res.data);
      })
      .catch((err) => {
        console.error("Axios Error:", err.message);
      });
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Dynamic Form System</h1>

      {/* Page buttons */}
      {pages.map((p) => (
        <Button
          key={p.page_id}
          variant={activePage === p.page_id ? "contained" : "outlined"}
          color="primary"
          style={{ margin: "5px" }}
          onClick={() => setActivePage(p.page_id)}
        >
          {p.page_name}
        </Button>
      ))}
      {/* Extra buttons for managing pages and fields */}
      <Button
        variant={activePage === "pages_manager" ? "contained" : "outlined"}
        style={{ margin: "5px" }}
        onClick={() => setActivePage("pages_manager")}
      >
        Manage Pages
      </Button>
      <Button
        variant={activePage === "fields_manager" ? "contained" : "outlined"}
        style={{ margin: "5px" }}
        onClick={() => setActivePage("fields_manager")}
      >
        Manage Fields
      </Button>

      {/* Render selected page only */}
      {activePage === "pages_manager" && (
        <PagesManager onPagesChange={() => setRefresh(!refresh)} />
      )}

      {activePage === "fields_manager" && <FormFieldsManager />}

      {activePage === "employee" && (
        <div>
          <h2>Employee Management</h2>
          <DynamicForm
            pageId="employee"
            editData={editData}                  
            onSuccess={() => {
              setRefresh(!refresh);
              setEditData(null);                
            }}
          />
          <DynamicTable
            key={`emp-${refresh}`}
            pageId="employee"
            onEdit={(row) => setEditData(row)}  
          />
        </div>
      )}

      {activePage === "department" && (
        <div>
          <h2>Department Management</h2>
          <DynamicForm
            pageId="department"
            editData={editData}                 
            onSuccess={() => {
              setRefresh(!refresh);
              setEditData(null);              
            }}
          />
          <DynamicTable
            key={`dep-${refresh}`}
            pageId="department"
            onEdit={(row) => setEditData(row)}
          />
        </div>
      )}
    </div>
  );
}

export default App;