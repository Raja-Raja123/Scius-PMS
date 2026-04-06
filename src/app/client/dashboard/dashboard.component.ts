import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { ClientAuthService } from '../client-auth.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  clientData: any;
  projects: any[] = [];
  issues: any[] = [];
  loading = false;
  showAddTicket = false;

  // Form for adding ticket
  ticketForm: FormGroup;
  selectedFile: File | null = null;

  // API URLs
  private apiUrl = 'https://scius.tech/link/sciuspms/API/public/index.php/api/client';

  constructor(
    private authService: ClientAuthService,
    private router: Router,
    private http: HttpClient,
    private fb: FormBuilder
  ) {
    this.ticketForm = this.fb.group({
      project_id: ['', Validators.required],
      issue_title: ['', Validators.required],
      description: ['', Validators.required],
      status: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.clientData = this.authService.getClientData();
    console.log('Client Data:', this.clientData);

    if (this.clientData) {
      this.fetchProjects();
      this.fetchIssues();
    }
  }

  // Get auth headers with token
  private getAuthHeaders() {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // Fetch projects for dropdown
  fetchProjects() {
    this.loading = true;
    const headers = this.getAuthHeaders();

    console.log('=== Fetching Projects ===');
    console.log('Token being used:', this.authService.getToken());
    console.log('Client ID:', this.authService.getClientId());

    this.http.post(`${this.apiUrl}/projects`, {}, { headers }).subscribe({
      next: (response: any) => {
        this.loading = false;
        console.log('Raw projects API response:', JSON.stringify(response, null, 2));

        const responseData = Array.isArray(response) ? response[0] : response;
        console.log('Parsed responseData:', responseData);
        console.log('responseData.projects:', responseData?.projects);
        console.log('Projects array length:', responseData?.projects?.length);

        if (responseData && responseData.status === 1) {
          this.projects = responseData.projects || [];

          if (this.projects.length === 0) {
            console.warn(' Projects array is EMPTY! Client ID', this.authService.getClientId(), 'has no projects assigned.');
            console.warn('Please ask backend to check client_projects table for client_id =', this.authService.getClientId());
          } else {
            console.log(' Projects loaded successfully:', this.projects);
          }
        } else {
          console.error('Projects API returned error status:', responseData);
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('❌ Error fetching projects:', error);
        if (error.status === 401) {
          console.error('Unauthorized! Token may be invalid.');
        }
      }
    });
  }

  // Fetch raised issues
  fetchIssues() {
    this.loading = true;
    const headers = this.getAuthHeaders();

    this.http.post(`${this.apiUrl}/issues/list`, {}, { headers }).subscribe({
      next: (response: any) => {
        this.loading = false;
        const responseData = Array.isArray(response) ? response[0] : response;

        if (responseData && responseData.status === 1) {
          this.issues = responseData.issues || [];
          console.log('Issues:', this.issues);
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error fetching issues:', error);
      }
    });
  }

  // Handle file selection
  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  // Add new ticket
  addTicket() {
    if (this.ticketForm.invalid) {
      Swal.fire('Error', 'Please fill all required fields', 'error');
      return;
    }

    this.loading = true;
    const token = this.authService.getToken();

    // Create FormData for file upload
    const formData = new FormData();
    formData.append('project_id', this.ticketForm.value.project_id);
    formData.append('issue_title', this.ticketForm.value.issue_title);
    formData.append('description', this.ticketForm.value.description);
    formData.append('status', this.ticketForm.value.status);

    if (this.selectedFile) {
      formData.append('attachment', this.selectedFile);
    }

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    this.http.post(`${this.apiUrl}/issue/add`, formData, { headers }).subscribe({
      next: (response: any) => {
        this.loading = false;
        const responseData = Array.isArray(response) ? response[0] : response;

        if (responseData && responseData.status === 1) {
          Swal.fire('Success', 'Ticket added successfully!', 'success');
          this.resetTicketForm();
          this.fetchIssues(); // Refresh the list
        } else {
          Swal.fire('Error', responseData?.message || 'Failed to add ticket', 'error');
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error adding ticket:', error);
        Swal.fire('Error', 'Something went wrong', 'error');
      }
    });
  }

  // Reset ticket form
  resetTicketForm() {
    this.ticketForm.reset();
    this.selectedFile = null;
    this.showAddTicket = false;

    // Reset file input
    const fileInput = document.getElementById('fileInput') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }

  // Toggle add ticket form
  toggleAddTicket() {
    this.showAddTicket = !this.showAddTicket;
    if (!this.showAddTicket) {
      this.resetTicketForm();
    }
  }

  // Get status badge class
  getStatusClass(status: number) {
    switch (status) {
      case 1: return 'status-urgent';
      case 2: return 'status-moderate';
      case 3: return 'status-normal';
      default: return 'status-normal';
    }
  }

  // Get status text
  getStatusText(status: number) {
    switch (status) {
      case 1: return 'Urgent';
      case 2: return 'Moderate';
      case 3: return 'Normal';
      default: return 'Normal';
    }
  }

  // Get progress color
  getProgressColor(progress: number) {
    if (progress >= 75) return '#51a200';
    if (progress >= 50) return '#febf10';
    if (progress >= 25) return '#ff9800';
    return '#c80000';
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/client/login']);
  }
}