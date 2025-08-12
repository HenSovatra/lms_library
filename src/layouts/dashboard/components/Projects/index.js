import React, { useState, useEffect } from "react"; // Added useState, useEffect

// @mui material components
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import CircularProgress from "@mui/material/CircularProgress"; // For loading indicator

// Soft UI Dashboard React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

// Soft UI Dashboard Materail-UI example components
import Table from "examples/Tables/Table";

// Data for the projects table (now a function that takes data)
import projectsTableData from "layouts/dashboard/components/Projects/data"; // Make sure this path is correct

// Base URLs for your Spring Boot APIs (replicated here for self-containment)
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8080/api";
const API_BOOKS_URL = `${API_BASE_URL}/books`;
const API_USERS_URL = `${API_BASE_URL}/users`;
const API_LOANS_URL = `${API_BASE_URL}/loans`;

function Projects() {
  // State for data fetched locally within Projects component
  const [loans, setLoans] = useState([]);
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [menu, setMenu] = useState(null);

  const openMenu = ({ currentTarget }) => setMenu(currentTarget);
  const closeMenu = () => setMenu(null);

  // Function to fetch all necessary data for the table
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [loansRes, booksRes, usersRes] = await Promise.all([
        fetch(API_LOANS_URL),
        fetch(API_BOOKS_URL),
        fetch(API_USERS_URL),
      ]);

      const loansData = await loansRes.json();
      const booksData = await booksRes.json();
      const usersData = await usersRes.json();

      setLoans(loansData);
      setBooks(booksData);
      setUsers(usersData);
    } catch (err) {
      console.error("Failed to fetch Projects table data:", err);
      setError("Failed to load recent loans. Please check your backend server and network connection.");
    } finally {
      setLoading(false);
    }
  };

  // Effect to fetch data on component mount
  useEffect(() => {
    fetchData();
  }, []);

  // Generate columns and rows using the data function with locally fetched data
  const { columns, rows } = projectsTableData(loans, books, users);

  const renderMenu = (
    <Menu
      id="simple-menu"
      anchorEl={menu}
      anchorOrigin={{
        vertical: "top",
        horizontal: "left",
      }}
      transformOrigin={{
        vertical: "top",
        horizontal: "right",
      }}
      open={Boolean(menu)}
      onClose={closeMenu}
    >
      <MenuItem onClick={closeMenu}>View Details</MenuItem>
      <MenuItem onClick={closeMenu}>Renew Selected</MenuItem>
      <MenuItem onClick={closeMenu}>Report Issue</MenuItem>
    </Menu>
  );

  if (loading) {
    return (
      <Card>
        <SoftBox display="flex" justifyContent="center" alignItems="center" p={3} minHeight="150px">
          <CircularProgress color="info" />
          <SoftTypography variant="h6" ml={2}>Loading Recent Loans...</SoftTypography>
        </SoftBox>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <SoftBox display="flex" justifyContent="center" alignItems="center" p={3} minHeight="150px" color="error">
          <SoftTypography variant="h6">{error}</SoftTypography>
        </SoftBox>
      </Card>
    );
  }

  return (
    <Card>
      <SoftBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <SoftBox>
          <SoftTypography variant="h6" gutterBottom>
            Recent Loans
          </SoftTypography>
          <SoftBox display="flex" alignItems="center" lineHeight={0}>
            <Icon
              sx={{
                fontWeight: "bold",
                color: ({ palette: { info } }) => info.main,
                mt: -0.5,
              }}
            >
              done_all
            </Icon>
            <SoftTypography variant="button" fontWeight="regular" color="text">
              &nbsp;<strong>{rows.length} loans</strong> this month {/* Dynamically show count */}
            </SoftTypography>
          </SoftBox>
        </SoftBox>
        <SoftBox color="text" px={2}>
          <Icon sx={{ cursor: "pointer", fontWeight: "bold" }} fontSize="small" onClick={openMenu}>
            more_vert
          </Icon>
        </SoftBox>
        {renderMenu}
      </SoftBox>
      <SoftBox
        sx={{
          "& .MuiTableRow-root:not(:last-child)": {
            "& td": {
              borderBottom: ({ borders: { borderWidth, borderColor } }) =>
                `${borderWidth[1]} solid ${borderColor}`,
            },
          },
        }}
      >
        {rows.length === 0 ? (
          <SoftBox py={3} textAlign="center">
            <SoftTypography variant="h6" color="text">No recent loan records available.</SoftTypography>
          </SoftBox>
        ) : (
          <Table columns={columns} rows={rows} />
        )}
      </SoftBox>
    </Card>
  );
}

export default Projects;
