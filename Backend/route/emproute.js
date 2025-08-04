const express = require('express');
const router = express.Router();
const Employee = require('../model/employee');

// Save personal details
router.post('/personal', async (req, res) => {
    try {
        const employee = new Employee({ personal: req.body });
        const saved = await employee.save();
        res.status(200).json(saved);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update employment details
router.put('/:id/employment', async (req, res) => {
    try {
        const updated = await Employee.findByIdAndUpdate(req.params.id, {
            employment: req.body
        }, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update compensation
router.put('/:id/compensation', async (req, res) => {
    try {
        const updated = await Employee.findByIdAndUpdate(req.params.id, {
            compensation: req.body
        }, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update address
router.put('/:id/address', async (req, res) => {
    try {
        const updated = await Employee.findByIdAndUpdate(req.params.id, {
            address: req.body
        }, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update other info
router.put('/:id/other', async (req, res) => {
    try {
        const updated = await Employee.findByIdAndUpdate(req.params.id, {
            other: req.body
        }, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});
router.get('/employees', async (req, res) => {
  try {
    const employees = await Employee.find(); // Fetch all documents
    res.status(200).json(employees);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch employees', error });
  }
});
// Update entire employee record
router.put('/:id', async (req, res) => {
  try {
    const updated = await Employee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: 'Update failed', details: err });
  }
});

router.put('/update/personal/:id', async (req, res) => {
  try {
    const existing = await Employee.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Employee not found' });

    const changes = {};
    const allowedFields = ['firstName', 'lastName', 'dob', 'gender', 'email'];

    // Compare and collect only the changed fields
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined && req.body[field] !== existing[field]) {
        changes[field] = req.body[field];
      }
    });

    if (Object.keys(changes).length === 0) {
      return res.status(200).json({ message: 'No changes detected. Data is already up to date.' });
    }

    // Preserve empId from the original record
    changes.empId = existing.empId;

    const updated = await Employee.findByIdAndUpdate(
      req.params.id,
      { $set: changes },
      { new: true, runValidators: true }
    );

    res.status(200).json({ message: 'Updated successfully', updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// Delete employee by ID
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Employee.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.status(200).json({ message: 'Employee deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
