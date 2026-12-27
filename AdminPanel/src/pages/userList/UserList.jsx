import React, { Fragment, useEffect, useState } from "react";
import styles from "./userList.module.css";
import { DataGrid } from "@material-ui/data-grid";
import { DeleteOutline } from "@material-ui/icons";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { errorMessage, userRequest } from "../../requestMethods";
import Avatar from "../../components/avatar/Avatar";

// Newest first, so a new account is on the first page. Clicking a column
// header still sorts; clicking it a third time goes back to this order.
const newestFirst = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const myId = useSelector((state) => state.user.currentUser?._id);

  useEffect(() => {
    userRequest
      .get("/users")
      .then((res) => setUsers([...res.data].sort(newestFirst)))
      .catch((err) => setLoadError(errorMessage(err)));
  }, []);

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete the account "${user.username}"? This cannot be undone.`)) return;
    try {
      await userRequest.delete(`/users/${user._id}`);
      setUsers((prev) => prev.filter((item) => item._id !== user._id));
    } catch (err) {
      window.alert(`Could not delete "${user.username}": ${errorMessage(err)}`);
    }
  };

  const columns = [
    {
      field: "username",
      headerName: "User",
      width: 200,
      renderCell: (params) => (
        <div className={styles.userListUser}>
          <Avatar user={params.row} className={styles.userListImg} />
          {params.row.username}
        </div>
      ),
    },
    {
      field: "name",
      headerName: "Name",
      width: 180,
      valueGetter: (params) => `${params.row.firstname} ${params.row.lastname}`,
    },
    { field: "email", headerName: "Email", width: 230 },
    {
      field: "isAdmin",
      headerName: "Role",
      width: 110,
      valueGetter: (params) => (params.row.isAdmin ? "Admin" : "Customer"),
    },
    {
      field: "createdAt",
      headerName: "Joined",
      width: 130,
      type: "date",
      valueGetter: (params) => new Date(params.row.createdAt),
    },
    {
      field: "action",
      headerName: "Action",
      width: 150,
      sortable: false,
      renderCell: (params) => (
        <Fragment>
          <Link to={"/user/" + params.row._id}>
            <button className={styles.userListButton}>Edit</button>
          </Link>
          {/* Deleting your own account here would sign you out for good. */}
          {params.row._id !== myId && (
            <button
              type="button"
              className={styles.userListDelete}
              aria-label={`Delete ${params.row.username}`}
              title="Delete"
              onClick={() => handleDelete(params.row)}
            >
              <DeleteOutline />
            </button>
          )}
        </Fragment>
      ),
    },
  ];

  return (
    <div className={styles.userList}>
      {loadError && <p role="alert">{loadError}</p>}
      <DataGrid
        rows={users}
        disableSelectionOnClick
        columns={columns}
        getRowId={(row) => row._id}
        pageSize={8}
        autoHeight
      />
    </div>
  );
};

export default UserList;
