const express = require("express");
const mongoose=require("mongoose");
const Student=require("./models/student");

const app = express();
const port = 4000;

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

const mongoURI = 'mongodb://127.0.0.1:27017/silverwink_db';

mongoose.connect(mongoURI)
.then(() => console.log('Connected to MongoDB successfully!'))
.catch((err) => console.error('MongoDB connection error:', err));

app.get("/",(req,res)=>{
    res.render("index")
});

app.post('/enroll', async (req, res) => {
    try {
        const { name, email, course } = req.body;
        const newStudent = new Student({ name, email, course });
    await newStudent.save();
        res.render('success', { student: newStudent });
    } 
    catch (error) {
        console.error('Error saving data:', error);
        res.status(500).send('An error occurred while saving the data.');
    }
});

app.get('/students', async (req, res) => {
    try {
        const allStudents = await Student.find().sort({ enrollmentDate: -1 });
        res.render('students', { students: allStudents });
    } 
    catch (error) {
        console.error('Error fetching data:', error);
        res.status(500).send('An error occurred while fetching the data.');
    }
});

app.get('/edit/:id', async (req, res) => {
    try {
        const studentToEdit = await Student.findById(req.params.id);
        if (!studentToEdit) {
            return res.status(404).send('Student not found')
        }
        res.render('edit', { student: studentToEdit });
    } catch (error) {
        console.error('error finding students:', error);
        res.status(500).send('Error loading edit form.');
    }
})

app.post('update/:id', async (req, res) => {

    try {
        const { name, email, course } = req.body;

        await Student.findByIdAndUpdate(req.params.id, {
            name: name,
            email: email,
            course: course
        });
        res.redirect('/students')
    } catch (error) {
        console.log('error updating students:', error);
        res.status(500).send('error updating the database.');
    }
});

app.post('/delete/:id', async(req,res)=>{
    try{
        await Student.findByIdAndDelete(req.params.id);

        res.redirect('/students');

    }catch(error){
        console.log('error  deleting students:', error);
        res.send(500).send('error deleting the record');
    }
});

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});