

// Soft UI Dashboard React layouts
import Dashboard from "layouts/dashboard";
import Tables from "layouts/tables";

import Icon from "@mui/material/Icon";// update this path based on your file location
import BooksManagement from "layouts/books";       // update this path based on your file location
import LoanManagement from "layouts/loan";  
// Soft UI Dashboard React icons
import Shop from "examples/Icons/Shop";
import Office from "examples/Icons/Office";
import UserManagement from "layouts/user";


const routes = [
  {
    type: "collapse",
    name: "Dashboard",
    key: "dashboard",
    route: "/dashboard",
    icon: <Shop size="12px" />,
    component: <Dashboard />,
    noCollapse: true,
  },
 
  {
    type: "collapse",
    name: "User Management",
    key: "users",
    icon: <Icon>group</Icon>,
    route: "/users",
    component: <UserManagement />, // create or import this
  },
  {
    type: "collapse",
    name: "Books Management",
    key: "books",
    icon: <Icon>menu_book</Icon>,
    route: "/books",
    component: <BooksManagement />, // create or import this
  },
  {
    type: "collapse",
    name: "Loan Management",
    key: "loans",
    icon: <Icon>request_page</Icon>,
    route: "/loans",
    component: <LoanManagement />, // create or import this
  },
];

export default routes;
