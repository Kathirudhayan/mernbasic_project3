
import { useState, useEffect } from "react";

export default function Todo() {
    const [item, setItem] = useState("");
    const [description, setDescription] = useState("");
    const [todoList, setTodoList] = useState([]);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [editId, setEditId] = useState(null);

    const apiUrl = "http://localhost:5000";

    // READ: Fetch all todos when component loads
    useEffect(() => {
        getItems();
    }, []);

    const getItems = () => {
        fetch(apiUrl + "/todos")
            .then(response => {
                if (!response.ok) {
                    throw new Error("Failed to fetch todos");
                }
                return response.json();
            })
            .then(data => {
                setTodoList(data);
            })
            .catch(error => {
                setError("Unable to fetch items");
            });
    };

    // CREATE / UPDATE: Add a new todo or update an existing todo
    const handleSubmit = () => {
        if (!item.trim() || !description.trim()) {
            setError("Please enter both item and description");
            setSuccess(false);
            return;
        }

        setError(null);
        setSuccess(false);

        const isEditing = editId !== null;

        fetch(
            isEditing ? `${apiUrl}/todos/${editId}` : `${apiUrl}/todos`,
            {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ title: item, description })
            }
        )
            .then(response => {
                if (!response.ok) {
                    throw new Error("Request failed");
                }
                return response.json();
            })
            .then(data => {
                if (isEditing) {
                    // Replace the updated todo in the array
                    setTodoList(prev =>
                        prev.map(todo =>
                            todo._id === editId ? data : todo
                        )
                    );
                } else {
                    // Add the new todo to the array
                    setTodoList(prev => [...prev, data]);
                }

                setItem("");
                setDescription("");
                setEditId(null);
                setSuccess(true);

                setTimeout(() => {
                    setSuccess(false);
                }, 3000);
            })
            .catch(error => {
                setError("Unable to save item");
                setSuccess(false);
            });
    };

    // EDIT: Load the selected todo into the input fields
    const handleEdit = (todo) => {
        setItem(todo.title);
        setDescription(todo.description || "");
        setEditId(todo._id);
        setError(null);
        setSuccess(false);
    };

    // CANCEL: Exit edit mode
    const handleCancel = () => {
        setItem("");
        setDescription("");
        setEditId(null);
        setError(null);
        setSuccess(false);
    };

    // DELETE: Delete a todo from MongoDB and React state
    const handleDelete = (id) => {
        fetch(`${apiUrl}/todos/${id}`, {
            method: "DELETE"
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Failed to delete");
                }
                return response.json();
            })
            .then(data => {
                setTodoList(prev =>
                    prev.filter(todo => todo._id !== id)
                );

                // Cancel editing if the deleted todo was being edited
                if (editId === id) {
                    setItem("");
                    setDescription("");
                    setEditId(null);
                }

                setError(null);
                setSuccess(false);
            })
            .catch(error => {
                setError("Unable to delete item");
            });
    };

    return (
        <>
            {/* Header */}
            <div className="row p-5 bg-dark text-white">
                <h1>Todo project with MERN stack</h1>
            </div>

            {/* Form section */}
            <div className="row mt-4">
                <h3>{editId ? "Edit Item" : "Add Item"}</h3>

                {success && (
                    <p className="text-success">
                        {editId
                            ? "Item updated successfully!"
                            : "Item added successfully!"}
                    </p>
                )}

                {error && (
                    <p className="text-danger">
                        {error}
                    </p>
                )}
            </div>

            <div className="form-group">
                <input
                    type="text"
                    className="form-control mb-2"
                    placeholder="Enter item"
                    value={item}
                    onChange={(e) => {
                        setItem(e.target.value);
                        setError(null);
                        setSuccess(false);
                    }}
                />

                <input
                    type="text"
                    className="form-control mb-2"
                    placeholder="Enter description"
                    value={description}
                    onChange={(e) => {
                        setDescription(e.target.value);
                        setError(null);
                        setSuccess(false);
                    }}
                />

                <button
                    className="btn btn-success mt-2"
                    onClick={handleSubmit}
                >
                    {editId ? "Update" : "Add"}
                </button>

                {editId && (
                    <button
                        className="btn btn-secondary mt-2 ms-2"
                        onClick={handleCancel}
                    >
                        Cancel
                    </button>
                )}
            </div>

            {/* Todo list section */}
            <div className="row mt-5">
                <h3>Todo List</h3>

                {todoList.length === 0 ? (
                    <p className="text-muted">No todos found.</p>
                ) : (
                    <ul className="list-group">
                        {todoList.map((todo) => (
                            <li
                                key={todo._id}
                                className="list-group-item d-flex justify-content-between align-items-center my-2"
                            >
                                <div className="d-flex gap-3 flex-wrap">
                                    <span className="fw-bold">
                                        {todo.title}
                                    </span>

                                    <span>
                                        {todo.description}
                                    </span>
                                </div>

                                <div className="d-flex gap-2">
                                    <button
                                        className="btn btn-danger"
                                        onClick={() =>
                                            handleDelete(todo._id)
                                        }
                                    >
                                        Delete
                                    </button>

                                    <button
                                        className="btn btn-primary"
                                        onClick={() =>
                                            handleEdit(todo)
                                        }
                                    >
                                        Edit
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}
