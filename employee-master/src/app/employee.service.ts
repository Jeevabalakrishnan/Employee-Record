
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private baseUrl = 'http://localhost:8888/api/employees';

  constructor(private http: HttpClient) {}

  // Save initial personal info
  savePersonal(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/personal`, data);
  }

  // Update employment details
  updateEmployment(id: string, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}/employment`, data);
  }

  // Update compensation details
  updateCompensation(id: string, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}/compensation`, data);
  }

  // Update address details
  updateAddress(id: string, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}/address`, data);
  }

  // Update other info
  updateOther(id: string, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}/other`, data);
  }

  // ✅ NEW: Fetch all employees from MongoDB for table view
  getAllEmployees(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/employees`);
  }
// Add this method
updateEmployee(id: string, data: any): Observable<any> {
  return this.http.put(`${this.baseUrl}/${id}`, data);
}
updatePersonal(id: string, data: any): Observable<any> {
  return this.http.put(`${this.baseUrl}/update/personal/${id}`, data);
}
deleteEmployee(id: string): Observable<any> {
  return this.http.delete(`${this.baseUrl}/${id}`);
}


}