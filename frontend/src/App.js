import React, { useEffect, useState } from "react";
import axios from "axios";
import { Button, Form, Table, Card, InputGroup } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

export default function App() {
  const [students, setStudents] = useState([]);
  const [year, setYear] = useState(1);
  const [fullname, setFullname] = useState("");
  const [membership_fee, setMembershipFee] = useState("Unpaid");
  const [tshirt_fee, setTshirtFee] = useState("Unpaid");
  const [membershipPartial, setMembershipPartial] = useState(0);
  const [tshirtPartial, setTshirtPartial] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [dashboard, setDashboard] = useState([]);
  const [search, setSearch] = useState("");

  const MEMBERSHIP_AMOUNT = 350;
  const TSHIRT_AMOUNT = 500;

  const loadStudents = async () => {
    const res = await axios.get(`http://localhost:8081/students/${year}`);
    const sorted = [...res.data].sort((a, b) =>
      a.fullname.toLowerCase().localeCompare(b.fullname.toLowerCase())
    );
    setStudents(sorted);
  };

  const loadDashboard = async () => {
    const res = await axios.get("http://localhost:8081/dashboard");
    setDashboard(res.data);
  };

  useEffect(() => {
    loadStudents();
    loadDashboard();
  }, [year]);

 
  const handleSubmit = async (e) => {
    e.preventDefault();
    const studentData = {
      fullname,
      year_level: year,
      membership_fee,
      tshirt_fee,
      membership_partial_amount:
        membership_fee === "Partial" ? membershipPartial : 0,
      tshirt_partial_amount: tshirt_fee === "Partial" ? tshirtPartial : 0,
    };

    try {
      if (editingId) {
        await axios.put(
          `http://localhost:8081/students/${editingId}`,
          studentData
        );
        alert("Student updated successfully!");
        setEditingId(null);
      } else {
        await axios.post("http://localhost:8081/students", studentData);
        alert("Student added successfully!");
      }

      setFullname("");
      setMembershipFee("Unpaid");
      setTshirtFee("Unpaid");
      setMembershipPartial(0);
      setTshirtPartial(0);

      await loadStudents();
      await loadDashboard();
    } catch (error) {
      console.error(error);
      alert("Something went wrong. Please try again.");
    }
  };

 
  const handleEdit = (s) => {
    setEditingId(s.id);
    setFullname(s.fullname);
    setMembershipFee(s.membership_fee);
    setTshirtFee(s.tshirt_fee);
    setMembershipPartial(s.membership_partial_amount || 0);
    setTshirtPartial(s.tshirt_partial_amount || 0);
  };


  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student? This action cannot be undone."
    );
    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:8081/students/${id}`);
      alert("Student deleted successfully!");
      await loadStudents();
      await loadDashboard();
    } catch (error) {
      console.error(error);
      alert("Failed to delete the student.");
    }
  };

  const filteredStudents = students.filter((s) =>
    s.fullname.toLowerCase().includes(search.toLowerCase())
  );

  const yearLabel = (y) =>
    ["Dashboard", "1st Year", "2nd Year", "3rd Year", "4th Year"][y];

  const getStatusStyle = (status) => {
    if (status === "Paid") return { color: "green", fontWeight: "600" };
    if (status === "Unpaid") return { color: "red", fontWeight: "600" };
    if (status === "Partial") return { color: "orange", fontWeight: "600" };
    return {};
  };

  const calculateTotalPaid = (s) => {
    let total = 0;
    if (s.membership_fee === "Paid") total += MEMBERSHIP_AMOUNT;
    else if (s.membership_fee === "Partial")
      total += parseFloat(s.membership_partial_amount || 0);

    if (s.tshirt_fee === "Paid") total += TSHIRT_AMOUNT;
    else if (s.tshirt_fee === "Partial")
      total += parseFloat(s.tshirt_partial_amount || 0);

    return total.toFixed(2);
  };

  const calculateRemaining = (s) => {
    const membershipPaid =
      s.membership_fee === "Paid"
        ? MEMBERSHIP_AMOUNT
        : s.membership_fee === "Partial"
        ? parseFloat(s.membership_partial_amount || 0)
        : 0;

    const tshirtPaid =
      s.tshirt_fee === "Paid"
        ? TSHIRT_AMOUNT
        : s.tshirt_fee === "Partial"
        ? parseFloat(s.tshirt_partial_amount || 0)
        : 0;

    const remaining =
      MEMBERSHIP_AMOUNT + TSHIRT_AMOUNT - (membershipPaid + tshirtPaid);
    return remaining.toFixed(2);
  };

  
  const totalStudentsOverall = dashboard.reduce(
    (acc, d) => acc + (d.total_students || 0),
    0
  );

  return (
    <div className="d-flex vh-100 bg-light">
      <div
        className="d-flex flex-column p-3 shadow-lg"
        style={{
          width: "260px",
          background: "linear-gradient(180deg, #f7d7ff 0%, #e0b3ff 100%)",
          color: "#4B0082",
          fontFamily: "'Poppins', sans-serif",
          minHeight: "100vh",
          borderRadius: "0 20px 20px 0",
        }}
      >
        <div className="mb-4 text-center">
          <h4 className="fw-bold mb-1" style={{ fontSize: "1.5rem" , marginTop: "20px"}}>
            PSITS Fees
          </h4>
          <small className="text-purple-800">Student Record System</small>
        </div>

        <ul className="nav flex-column gap-3">
          <li className="nav-item">
            <button
              className={`w-100 py-2 fw-semibold ${
                year === 0
                  ? "bg-white text-purple shadow-sm"
                  : "bg-purple-100 text-purple"
              }`}
              style={{ borderRadius: "15px", border: "none", marginTop: "70px" }}
              onClick={() => setYear(0)}
            >
              📊 Dashboard
            </button>
          </li>
          {[1, 2, 3, 4].map((lvl) => (
            <li key={lvl} className="nav-item">
              <button
                className={`w-100 py-2 fw-semibold ${
                  year === lvl
                    ? "bg-white text-purple shadow-sm"
                    : "bg-purple-100 text-purple"
                }`}
                style={{ borderRadius: "15px", border: "none" }}
                onClick={() => setYear(lvl)}
              >
                🎓 {yearLabel(lvl)}
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-auto text-center small text-purple-700">
          &copy; {new Date().getFullYear()} PSITS
        </div>
      </div>

      
      <div
        className="flex-grow-1 p-4 overflow-auto"
        style={{ backgroundColor: "#faf4ff" }}
      >
        {year === 0 ? (
          <>
            <h3 className="fw-bold mb-4 text-center text-purple">
              Fee Collection Dashboard
            </h3>

            <div className="row g-4 justify-content-center">
              {dashboard.map((d, i) => (
                <div className="col-md-6 col-lg-3" key={i}>
                  <Card
                    className="shadow-sm border-0 h-100"
                    style={{
                      borderRadius: "18px",
                      background: "linear-gradient(135deg, #e0b3ff, #f7d7ff)",
                    }}
                  >
                    <Card.Body className="d-flex flex-column justify-content-between">
                      <div className="text-center mb-3">
                        <h4 className="fw-bold text-purple mb-1">
                          {yearLabel(d.year_level)}
                        </h4>
                        <small className="text-purple-200">
                          Total Students: {d.total_students}
                        </small>
                      </div>

                      <div
                        className="text-center py-4 rounded-4 mb-3 shadow-sm"
                        style={{
                          background: "linear-gradient(135deg, #d1b3ff, #f2d9ff)",
                          color: "#4B0082",
                        }}
                      >
                        <h6 className="fw-semibold mb-1 text-uppercase">
                          Total Collected
                        </h6>
                        <h1
                          className="fw-bolder mb-0"
                          style={{ fontSize: "2.6rem", letterSpacing: "1px" }}
                        >
                          ₱{(parseFloat(d.total_collected) || 0).toFixed(2)}
                        </h1>
                      </div>

                      <div className="p-3 rounded-3 mb-2 bg-white shadow-sm">
                        <h6 className="fw-semibold text-center mb-2 text-purple">
                          Membership Fee
                        </h6>
                        <div className="d-flex justify-content-between px-2 small">
                          <span className="text-success fw-semibold">
                            Paid: {d.paid_membership}
                          </span>
                          <span className="text-warning fw-semibold">
                            Partial: {d.partial_membership}
                          </span>
                          <span className="text-danger fw-semibold">
                            Unpaid: {d.unpaid_membership}
                          </span>
                        </div>
                      </div>

                      <div className="p-3 rounded-3 bg-white shadow-sm">
                        <h6 className="fw-semibold text-center mb-2 text-purple">
                          Department Shirt
                        </h6>
                        <div className="d-flex justify-content-between px-2 small">
                          <span className="text-success fw-semibold">
                            Paid: {d.paid_tshirt}
                          </span>
                          <span className="text-warning fw-semibold">
                            Partial: {d.partial_tshirt}
                          </span>
                          <span className="text-danger fw-semibold">
                            Unpaid: {d.unpaid_tshirt}
                          </span>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </div>
              ))}

              
              <div className="col-md-6 col-lg-3">
                <Card
                  className="shadow-sm border-0 h-100"
                  style={{
                    borderRadius: "18px",
                    background: "linear-gradient(135deg, #ffe0f7, #ffd1f2)",
                  }}
                >
                  <Card.Body className="d-flex flex-column justify-content-center align-items-center">
                    <h4 className="fw-bold text-purple mb-2">Overall Total</h4>
                    <h1
                      className="fw-bolder"
                      style={{ fontSize: "3rem", letterSpacing: "1px" }}
                    >
                      {totalStudentsOverall}
                    </h1>
                    <small className="text-purple-200">Total Students</small>
                  </Card.Body>
                </Card>
              </div>
            </div>
          </>
        ) : (
          <>
            <h3 className="fw-bold mb-4 text-center" style={{ color: "purple" }}>
              {yearLabel(year)} Students
            </h3>

            <div className="mb-4">
              <InputGroup
                className="shadow-sm"
                style={{ maxWidth: "700px", margin: "0 auto" }}
              >
                <Form.Control
                  type="text"
                  placeholder="🔍 Search student name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="p-3 fs-5"
                />
              </InputGroup>
            </div>

            <Form
              onSubmit={handleSubmit}
              className="card p-4 mb-4 shadow-sm border-0 bg-white rounded-4"
            >
              <div className="row g-3 align-items-end">
                <div className="col-md-3">
                  <Form.Control
                    placeholder="Full Name"
                    value={fullname}
                    onChange={(e) => setFullname(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <Form.Select
                    value={membership_fee}
                    onChange={(e) => setMembershipFee(e.target.value)}
                  >
                    <option value="Unpaid">Membership - Unpaid</option>
                    <option value="Paid">Membership - Paid</option>
                    <option value="Partial">Membership - Partial</option>
                  </Form.Select>
                  {membership_fee === "Partial" && (
                    <Form.Control
                      type="number"
                      min="0"
                      placeholder="Enter partial amount"
                      value={membershipPartial}
                      onChange={(e) => setMembershipPartial(e.target.value)}
                      className="mt-2"
                    />
                  )}
                </div>
                <div className="col-md-3">
                  <Form.Select
                    value={tshirt_fee}
                    onChange={(e) => setTshirtFee(e.target.value)}
                  >
                    <option value="Unpaid">Dept Shirt - Unpaid</option>
                    <option value="Paid">Dept Shirt - Paid</option>
                    <option value="Partial">Dept Shirt - Partial</option>
                  </Form.Select>
                  {tshirt_fee === "Partial" && (
                    <Form.Control
                      type="number"
                      min="0"
                      placeholder="Enter partial amount"
                      value={tshirtPartial}
                      onChange={(e) => setTshirtPartial(e.target.value)}
                      className="mt-2"
                    />
                  )}
                </div>
                <div className="col-md-2">
                  <Button
                    type="submit"
                    variant="success"
                    className="w-100 fw-bold"
                    style={{ backgroundColor: "purple" }}
                  >
                    {editingId ? "Update" : "Add"}
                  </Button>
                </div>
              </div>
            </Form>

            <Table bordered hover responsive className="shadow-sm bg-white rounded-4 text-purple">
              <thead className="table-secondary text-center">
                <tr>
                  <th>Name</th>
                  <th>Membership</th>
                  <th>Dept Shirt</th>
                  <th>Total Paid</th>
                  <th>Remaining</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((s) => (
                    <tr key={s.id} className="align-middle text-center">
                      <td className="fw-semibold text-start">{s.fullname}</td>
                      <td style={getStatusStyle(s.membership_fee)}>
                        {s.membership_fee === "Partial"
                          ? `Partial - ₱${s.membership_partial_amount}`
                          : s.membership_fee}
                      </td>
                      <td style={getStatusStyle(s.tshirt_fee)}>
                        {s.tshirt_fee === "Partial"
                          ? `Partial - ₱${s.tshirt_partial_amount}`
                          : s.tshirt_fee}
                      </td>
                      <td className="fw-bold text-primary">₱{calculateTotalPaid(s)}</td>
                      <td className="fw-bold text-danger">₱{calculateRemaining(s)}</td>
                      <td>
                        <Button
                          variant="warning"
                          size="sm"
                          onClick={() => handleEdit(s)}
                        >
                          Edit
                        </Button>{" "}
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(s.id)}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </>
        )}
      </div>
    </div>
  );
}
