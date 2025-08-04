const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
    personal: {
        empId:String,
        firstName: String,
        lastName: String,
        dob: String,
        gender: String,
        email: String,
        phone: String
    },
    employment: {
        department: String,
        jobTitle: String,
        employmentType: String,
        hireDate: String,
        status: String,
        manager: String
    },
    compensation: {
        salary: Number,
        payFrequency: String,
        bankAccount: String
    },
    address: {
        addressLine1: String,
        addressLine2: String,
        city: String,
        state: String,
        postalCode: Number,
        country: String
    },
    other: {
        emergencyContactName: String,
        emergencyContactNumber: String,
        notes: String
    }
});

module.exports = mongoose.model('Employee', employeeSchema);
