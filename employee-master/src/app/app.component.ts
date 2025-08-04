

import { Component } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { EmployeeService } from './employee.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'employee-master';
  form!: FormGroup;
  employeeId: string = '';
  employees: any[] = [];
  generatedEmpId = '';
  ViewAddEmp = false;
  tabs: string[] = ['personal', 'employment', 'compensation', 'address', 'other'];
  currentTab: string = 'personal';
  formDataStorage: any = {};
  ViewEmpSection = false;
  selectedEmp: any = null;

  isEditing: boolean = false;

  constructor(private fb: FormBuilder, private employeeService: EmployeeService) {}

searchTerm: string = '';
filteredEmployees: any[] = [];
searchControl = new FormControl('');
ngOnInit(): void {
  this.initializeForm();

  this.employeeService.getAllEmployees().subscribe({
    next: (data) => {
      this.employees = data;
      this.filteredEmployees = [...this.employees]; // Initial list
      this.generatedEmpId = this.getNextEmpId();

      // ✅ Search filter: safely handle string | null
    this.searchControl.valueChanges.subscribe((query: string | null) => {
  this.filterEmployees(query ?? '');
});
    },
    error: (err) => console.error('Error fetching employees:', err)
  });
}
onSearchClick(): void {
  this.filterEmployees(this.searchTerm);
}

deleteEmployee(id: string): void {
  if (confirm('Are you sure you want to delete this employee?')) {
    this.employeeService.deleteEmployee(id).subscribe({
      next: () => {
        this.employees = this.employees.filter(emp => emp._id !== id);
        this.applyFilter(); 
      },
      error: (error) => {
        console.error('Delete failed', error);
      }
    });
  }
}

applyFilter(): void {
  const term = this.searchTerm.toLowerCase();

  this.filteredEmployees = this.employees.filter(emp => {
    const empId = emp.personal?.empId?.toLowerCase() || '';
    const fullName = `${emp.personal?.firstName || ''} ${emp.personal?.lastName || ''}`.toLowerCase();
    const department = emp.employment?.department?.toLowerCase() || '';

    return (
      empId.includes(term) ||
      fullName.includes(term) ||
      department.includes(term)
    );
  });

  this.currentPage = 1; // Reset to first page when filtering
}


filterEmployees(query: string = ''): void {
  const lowerQuery = query.toLowerCase();

  this.filteredEmployees = this.employees.filter(emp => {
    const empId = emp.personal?.empId?.toLowerCase() || '';
    const fullName = `${emp.personal?.firstName || ''} ${emp.personal?.lastName || ''}`.toLowerCase();
    const department = emp.employment?.department?.toLowerCase() || '';

    return (
      empId.includes(lowerQuery) ||
      fullName.includes(lowerQuery) ||
      department.includes(lowerQuery)
    );
  });
}
  countries = [ 'Argentina', 'Australia', 'Brazil', 'Canada', 'China', 'Egypt', 'France', 'Germany', 'India', 'Indonesia', 'Italy', 'Japan', 'Mexico', 'Russia', 'Saudi Arabia', 'South Africa', 'South Korea', 'Thailand', 'United Kingdom', 'United States' ];

  states = [ 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal' ];

  showNativeDatePicker(event: FocusEvent): void {
    const input = event.target as HTMLInputElement;
    (input as any).showPicker?.();
  }


currentPage = 1;
itemsPerPage = 5;


get paginatedEmployees(): any[] {
  const start = (this.currentPage - 1) * this.itemsPerPage;
  const end = start + this.itemsPerPage;
  return this.filteredEmployees.slice(start, end);
}
clearFilter(): void {
  this.searchTerm = '';
  this.filteredEmployees = [...this.employees];  // Reset to full list
  this.currentPage = 1;                          // Reset pagination
}


get totalPages(): number {
  return Math.ceil(this.employees.length / this.itemsPerPage);
}

  initializeForm(): void {
    this.form = this.fb.group({
      personal: this.fb.group({
        empId: [this.generatedEmpId],
        firstName: ['', Validators.required],
        lastName: [''],
        dob: ['', Validators.required],
        gender: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      }),
      employment: this.fb.group({
        department: ['', Validators.required],
        jobTitle: ['', Validators.required],
        employmentType: ['', Validators.required],
        hireDate: ['', Validators.required],
        status: ['', Validators.required],
        manager: ['', Validators.required],
      }),
      compensation: this.fb.group({
        salary: ['', Validators.required],
        payFrequency: ['', Validators.required],
        bankAccount: ['', Validators.required],
      }),
      address: this.fb.group({
        addressLine1: ['', Validators.required],
        addressLine2: [''],
        city: ['', Validators.required],
        state: ['', Validators.required],
        postalCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
        country: ['', Validators.required],
      }),
      other: this.fb.group({
        emergencyContactName: ['', Validators.required],
        emergencyContactNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
        notes: [''],
      }),
    });
  }

  getNextEmpId(): string {
    const usedNumbers = this.employees.map((emp: any) => {
      const id = emp?.personal?.empId || emp?.empId;
      if (!id || !id.startsWith('EMP')) return null;
      const num = parseInt(id.replace('EMP', ''));
      return isNaN(num) ? null : num;
    }).filter((num): num is number => num !== null);

    let nextNum = 1;
    while (usedNumbers.includes(nextNum)) {
      nextNum++;
    }

    return 'EMP' + nextNum.toString().padStart(3, '0');
  }

goToNext(tab: string): void {
  const currentGroup = this.form.get(this.currentTab) as FormGroup | null;
  if (!currentGroup?.valid) {
    currentGroup?.markAllAsTouched();
    return;
  }

  const currentData = currentGroup.value;


  if (this.isEditing) {
    this.formDataStorage[this.currentTab] = currentData;

    if (this.currentTab === 'personal') {
      this.employeeService.updatePersonal(this.employeeId, currentData).subscribe({
        next: () => {
          this.currentTab = tab;
        },
        error: (err: any) => console.error('Failed to update personal:', err)
      });
    } else if (this.currentTab === 'employment') {
      this.employeeService.updateEmployment(this.employeeId, currentData).subscribe({
        next: () => {
          this.currentTab = tab;
        },
        error: (err: any) => console.error('Failed to update employment:', err)
      });
    } else if (this.currentTab === 'compensation') {
      this.employeeService.updateCompensation(this.employeeId, currentData).subscribe({
        next: () => {
          this.currentTab = tab;
        },
        error: (err: any) => console.error('Failed to update compensation:', err)
      });
    } else if (this.currentTab === 'address') {
      this.employeeService.updateAddress(this.employeeId, currentData).subscribe({
        next: () => {
          this.currentTab = tab;
        },
        error: (err: any) => console.error('Failed to update address:', err)
      });
    }

    return;
  }


if (this.currentTab === 'personal') {
  this.employeeService.savePersonal(currentData).subscribe({
    next: (res: any) => {
      this.employeeId = res._id;

      // 💡 Make sure to preserve empId manually if response doesn't return it
      this.form.get('personal.empId')?.setValue(this.generatedEmpId);

      this.formDataStorage[this.currentTab] = currentData;
      this.currentTab = tab;
    },
    error: (err) => console.error('Failed to save personal:', err)
  });

  } else if (this.currentTab === 'employment') {
    this.employeeService.updateEmployment(this.employeeId, currentData).subscribe({
      next: () => {
        this.formDataStorage[this.currentTab] = currentData;
        this.currentTab = tab;
      },
      error: (err) => console.error('Failed to save employment:', err)
    });
  } else if (this.currentTab === 'compensation') {
    this.employeeService.updateCompensation(this.employeeId, currentData).subscribe({
      next: () => {
        this.formDataStorage[this.currentTab] = currentData;
        this.currentTab = tab;
      },
      error: (err) => console.error('Failed to save compensation:', err)
    });
  } else if (this.currentTab === 'address') {
    this.employeeService.updateAddress(this.employeeId, currentData).subscribe({
      next: () => {
        this.formDataStorage[this.currentTab] = currentData;
        this.currentTab = tab;
      },
      error: (err) => console.error('Failed to save address:', err)
    });
  }
}

  goToTab(tab: string): void {
    this.currentTab = tab;
  }


  onSubmit(): void {
    const lastGroup = this.form.get('other') as FormGroup | null;
    if (!lastGroup?.valid) {
      lastGroup?.markAllAsTouched();
      return;
    }

    const otherData = lastGroup.value;

    if (this.isEditing) {
      this.updateAllDetails();
      return;
    }


    this.employeeService.updateOther(this.employeeId, otherData).subscribe({
      next: () => {
        this.formDataStorage['other'] = otherData;
        this.refreshAfterSave();
      },
      error: (err) => {
        console.error('Failed to save final step:', err);
        alert('Something went wrong while saving the data.');
      }
    });
  }

  refreshAfterSave(): void {
    this.employeeService.getAllEmployees().subscribe({
      next: (data) => {
        this.employees = data;
        this.generatedEmpId = this.getNextEmpId();
        this.initializeForm();
        this.currentTab = 'personal';
        this.ViewAddEmp = false;
        this.isEditing = false;
      },
      error: (err) => console.error('Failed to refresh employee list:', err)
    });
  }


updateAllDetails(): void {
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }

  const formValue = this.form.value;

  this.employeeService.updateEmployee(this.employeeId, formValue).subscribe({
    next: () => {
      alert('✅ Employee details updated successfully.');
      this.refreshAfterSave();
    },
    error: (err) => {
      console.error('Update failed', err);
      alert('❌ Failed to save changes. Please try again.');
    }
  });
}



onEditEmployee(employee: any): void {
  this.isEditing = true;
  this.ViewAddEmp = true;
  this.ViewEmpSection = false;
  this.selectedEmp = employee;

  const safeEmpId = employee?.personal?.empId || this.getNextEmpId();

  this.generatedEmpId = safeEmpId;
  this.employeeId = employee._id;

  this.form.patchValue({
    personal: {
      ...employee.personal,
      empId: safeEmpId,  
    },
    employment: employee.employment || {},
    compensation: employee.compensation || {},
    address: employee.address || {},
    other: employee.other || {},
  });

  this.currentTab = 'personal';
}

  addEmp(): void {
    this.ViewAddEmp = true;
    this.ViewEmpSection = false;
    this.selectedEmp = null;
    this.generatedEmpId = this.getNextEmpId();
    this.initializeForm();
    this.currentTab = 'personal';
    this.isEditing = false;
  }

  viewEmployee(emp: any): void {
    this.selectedEmp = emp;
    this.ViewEmpSection = true;
    this.ViewAddEmp = false;
  }

  closeView(): void {
    this.ViewEmpSection = false;
    this.ViewAddEmp = false;
    this.selectedEmp = null;
  }

  ViewEmp(): void {
    this.ViewAddEmp = false;
  }

  onReset(tabName: string): void {
    const section = this.form.get(tabName) as FormGroup | FormArray | null;
    section?.reset();
  }
}
