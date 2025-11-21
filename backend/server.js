const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());


const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "school_feesystem",
});

db.connect((err) => {
  if (err) {
    console.error("❌ Database connection failed:", err);
  } else {
    console.log("✅ MySQL connected successfully!");
  }
});

app.post("/students", (req, res) => {
  const {
    fullname,
    year_level,
    membership_fee,
    tshirt_fee,
    membership_partial_amount,
    tshirt_partial_amount,
  } = req.body;

  const sql = `
    INSERT INTO students 
    (fullname, year_level, membership_fee, tshirt_fee, membership_partial_amount, tshirt_partial_amount) 
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.query(
    sql,
    [
      fullname,
      year_level,
      membership_fee,
      tshirt_fee,
      membership_partial_amount,
      tshirt_partial_amount,
    ],
    (err) => {
      if (err) return res.status(500).json({ error: err });
      return res.json({ message: "Student added successfully!" });
    }
  );
});

app.get("/students/:year", (req, res) => {
  const year = req.params.year;
  const sql =
    "SELECT * FROM students WHERE year_level = ? ORDER BY fullname ASC";
  db.query(sql, [year], (err, data) => {
    if (err) return res.status(500).json({ error: err });
    return res.json(data);
  });
});


app.put("/students/:id", (req, res) => {
  const id = req.params.id;
  const {
    fullname,
    membership_fee,
    tshirt_fee,
    membership_partial_amount,
    tshirt_partial_amount,
  } = req.body;

  const sql = `
    UPDATE students 
    SET fullname = ?, 
        membership_fee = ?, 
        tshirt_fee = ?, 
        membership_partial_amount = ?, 
        tshirt_partial_amount = ? 
    WHERE id = ?
  `;
  db.query(
    sql,
    [
      fullname,
      membership_fee,
      tshirt_fee,
      membership_partial_amount,
      tshirt_partial_amount,
      id,
    ],
    (err) => {
      if (err) return res.status(500).json({ error: err });
      return res.json({ message: "Student updated successfully!" });
    }
  );
});


app.delete("/students/:id", (req, res) => {
  const id = req.params.id;
  const sql = "DELETE FROM students WHERE id = ?";
  db.query(sql, [id], (err) => {
    if (err) return res.status(500).json({ error: err });
    return res.json({ message: "Student deleted successfully!" });
  });
});

app.get("/dashboard", (req, res) => {
  const sql = `
    SELECT 
      year_level,
      COUNT(*) AS total_students,
      SUM(membership_fee='Paid') AS paid_membership,
      SUM(membership_fee='Partial') AS partial_membership,
      SUM(membership_fee='Unpaid') AS unpaid_membership,
      SUM(tshirt_fee='Paid') AS paid_tshirt,
      SUM(tshirt_fee='Partial') AS partial_tshirt,
      SUM(tshirt_fee='Unpaid') AS unpaid_tshirt,
      SUM(
        CASE 
          WHEN membership_fee='Paid' THEN 350
          WHEN membership_fee='Partial' THEN membership_partial_amount
          ELSE 0
        END
      +
        CASE 
          WHEN tshirt_fee='Paid' THEN 500
          WHEN tshirt_fee='Partial' THEN tshirt_partial_amount
          ELSE 0
        END
      ) AS total_collected
    FROM students
    GROUP BY year_level
    ORDER BY year_level
  `;

  db.query(sql, (err, yearData) => {
    if (err) return res.status(500).json({ error: err });

    // Compute overall totals
    const overall = {
      year_level: "Overall",
      total_students: yearData.reduce((a, b) => a + b.total_students, 0),
      paid_membership: yearData.reduce((a, b) => a + b.paid_membership, 0),
      partial_membership: yearData.reduce((a, b) => a + b.partial_membership, 0),
      unpaid_membership: yearData.reduce((a, b) => a + b.unpaid_membership, 0),
      paid_tshirt: yearData.reduce((a, b) => a + b.paid_tshirt, 0),
      partial_tshirt: yearData.reduce((a, b) => a + b.partial_tshirt, 0),
      unpaid_tshirt: yearData.reduce((a, b) => a + b.unpaid_tshirt, 0),
      total_collected: yearData.reduce(
        (a, b) => a + parseFloat(b.total_collected || 0),
        0
      ),
    };

    res.json([...yearData, overall]);
  });
});

app.listen(8081, () => {
  console.log("🚀 Server running on port 8081");
});
