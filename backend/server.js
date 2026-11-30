const express = require('express');
const mongoose = require('mongoose');
const app = express();
const cors = require('cors');
app.use(cors());

app.use(express.json());

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/todos')
.then(() => {
    console.log('Connected to MongoDB');
})
.catch((err) => {
    console.error('Error connecting to MongoDB:', err);
});

// Define Todo schema
const todoSchema = new mongoose.Schema({
    title:{
        required: true,
        type: String  
    },
    description: String
});

// Create Todo model
const TodoModel = mongoose.model('Todo', todoSchema);

app.post('/todos', (req, res) => {
    const { title, description } = req.body;

    const newTodo = new TodoModel({
        title,
        description
    });
    newTodo.save()
        .then((savedTodo) => {
            console.log('New todo added:', savedTodo);
            res.status(201).send(savedTodo);
        })
        .catch((err) => {
            console.error('Error adding todo:', err);
            res.status(500).send({ error: 'Internal Server Error' });
        });
});
app.get('/todos', (req, res) => {
    TodoModel.find()
        .then((todos) => {
            res.json(todos);
        })
        .catch((err) => {
            console.error('Error fetching todos:', err);
            res.status(500).send({ error: 'Internal Server Error' });
        });
});
app.put('/todos/:id', (req, res) => {
    const id = req.params.id;
    const { title, description } = req.body;

    TodoModel.findByIdAndUpdate(id, { title, description }, { new: true })
        .then((updatedTodo) => {
            if (!updatedTodo) {
                return res.status(404).send({ error: 'Todo not found' });
            }
            res.send(updatedTodo);
        })
        .catch((err) => {
            console.error('Error updating todo:', err);
            res.status(500).send({ error: 'Internal Server Error' });
        });
});
app.delete('/todos/:id', (req, res) => {
    const id = req.params.id;

    TodoModel.findByIdAndDelete(id)
        .then((deletedTodo) => {
            if (!deletedTodo) {
                return res.status(404).send({ error: 'Todo not found' });
            }
            res.send({ message: 'Todo deleted successfully' });
        })
        .catch((err) => {
            console.error('Error deleting todo:', err);
            res.status(500).send({ error: 'Internal Server Error' });
        });
});
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});