import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import Swal from 'sweetalert2';
import { UserserviceService } from '../userservice.service';

@Component({
  selector: 'app-tickets',
  templateUrl: './tickets.component.html',
  styleUrls: ['./tickets.component.css']
})
export class TicketsComponent implements OnInit {
  visible = true;
  loading = false;

  // Table
  displayedColumns: string[] = ['sno', 'project_name', 'issue_title', 'client_name', 'priority', 'progress', 'created_at', 'action'];
  dataSource: any;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  // Tickets data
  allTickets: any[] = [];

  // Priority options (based on status)
  priorityOptions = [
    { value: 0, label: 'Normal', color: 'priority-normal' },
    { value: 1, label: 'Moderate', color: 'priority-moderate' },
    { value: 2, label: 'Urgent', color: 'priority-urgent' }
  ];

  // Progress options (based on issue_progress)
  progressOptions = [
    { value: 0, label: 'Open', color: 'progress-open' },
    { value: 1, label: 'On Process', color: 'progress-process' },
    { value: 2, label: 'Completed', color: 'progress-completed' }
  ];

  // View dialog variables
  viewDialogVisible: boolean = false;
  selectedTicket: any = {};

  // Edit variables
  editingId: number | null = null;
  editTicket: any = {};

  constructor(
    private fb: FormBuilder,
    private service: UserserviceService,
    private dialog: MatDialog
  ) { }

  ngOnInit() {
    this.fetchTickets();
  }

  // Fetch all tickets
  fetchTickets() {
    this.loading = true;
    this.service.fetchClientIssues().subscribe({
      next: (response: any) => {
        this.loading = false;
        if (response && response[0]) {
          this.allTickets = response[0];
          this.dataSource = new MatTableDataSource(this.allTickets);
          this.dataSource.paginator = this.paginator;
        } else {
          this.dataSource = new MatTableDataSource([]);
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error fetching tickets:', error);
        Swal.fire('Error', 'Failed to load tickets', 'error');
      }
    });
  }

  updatePriority(issue_id: number, currentPriority: number) {
    Swal.fire({
      title: 'Update Priority',
      input: 'select',
      inputOptions: {
        '0': 'Normal',
        '1': 'Moderate',
        '2': 'Urgent'
      },
      inputValue: currentPriority.toString(),
      showCancelButton: true,
      confirmButtonText: 'Update',
      cancelButtonText: 'Cancel',
      inputValidator: (value) => {
        if (!value) {
          return 'Please select a priority!';
        }
        return null;
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        const newPriority = parseInt(result.value);
        this.loading = true;

        // Using status update endpoint (same as before)
        this.service.updateClientIssue(issue_id, newPriority).subscribe({
          next: (response: any) => {
            this.loading = false;
            if (response && response[0]?.status === 1) {
              Swal.fire('Success', 'Priority updated successfully', 'success');
              this.fetchTickets();
            } else {
              Swal.fire('Error', 'Failed to update priority', 'error');
            }
          },
          error: (error) => {
            this.loading = false;
            console.error('Error updating priority:', error);
            Swal.fire('Error', error.error?.message || 'Failed to update priority', 'error');
          }
        });
      }
    });
  }

  // Update Progress (issue_progress)
  updateProgress(issue_id: number, currentProgress: number) {
    Swal.fire({
      title: 'Update Progress',
      input: 'select',
      inputOptions: {
        '0': 'Open',
        '1': 'On Process',
        '2': 'Completed'
      },
      inputValue: currentProgress.toString(),
      showCancelButton: true,
      confirmButtonText: 'Update',
      cancelButtonText: 'Cancel',
      inputValidator: (value) => {
        if (!value) {
          return 'Please select a progress!';
        }
        return null;
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        const newProgress = parseInt(result.value);
        this.loading = true;

        // Use the new progress update endpoint
        this.service.updateClientIssueProgress(issue_id, newProgress).subscribe({
          next: (response: any) => {
            this.loading = false;
            if (response && response[0]?.status === 1) {
              Swal.fire('Success', response[0].message || 'Progress updated successfully', 'success');
              this.fetchTickets();
            } else {
              Swal.fire('Error', 'Failed to update progress', 'error');
            }
          },
          error: (error) => {
            this.loading = false;
            console.error('Error updating progress:', error);
            Swal.fire('Error', error.error?.message || 'Failed to update progress', 'error');
          }
        });
      }
    });
  }

  // View ticket details
  // viewTicket(ticket: any) {
  //   this.selectedTicket = ticket;
  //   this.viewDialogVisible = true;
  // }

  // View ticket details - fetch from API
  viewTicket(ticket: any) {
    this.loading = true;
    this.service.viewClientIssue(ticket.id).subscribe({
      next: (response: any) => {
        this.loading = false;
        if (response && response[0] && response[0][0]) {
          this.selectedTicket = response[0][0];
          this.viewDialogVisible = true;
        } else {
          Swal.fire('Error', 'Failed to fetch ticket details', 'error');
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error fetching ticket details:', error);
        Swal.fire('Error', error.error?.message || 'Failed to fetch ticket details', 'error');
      }
    });
  }
  // Get attachment URL
  getAttachmentUrl(attachment: string): string {
    if (!attachment) return '';
    // If attachment is already a full URL, return it
    if (attachment.startsWith('http')) {
      return attachment;
    }
    // Otherwise, construct the full URL using your base URL
    // You may need to adjust this based on your file storage location
    return `https://scius.tech/link/sciuspms/API/public/${attachment}`;
  }
  // Close view dialog
  closeViewDialog() {
    this.viewDialogVisible = false;
    this.selectedTicket = {};
  }

  // Get priority class
  getPriorityClass(status: number): string {
    switch (status) {
      case 0: return 'priority-normal';
      case 1: return 'priority-moderate';
      case 2: return 'priority-urgent';
      default: return 'priority-normal';
    }
  }

  // Get priority label
  getPriorityLabel(status: number): string {
    switch (status) {
      case 0: return 'Normal';
      case 1: return 'Moderate';
      case 2: return 'Urgent';
      default: return 'Normal';
    }
  }

  // Get progress class
  getProgressClass(progress: number): string {
    switch (progress) {
      case 0: return 'progress-open';
      case 1: return 'progress-process';
      case 2: return 'progress-completed';
      default: return 'progress-open';
    }
  }

  // Get progress label
  getProgressLabel(progress: number): string {
    switch (progress) {
      case 0: return 'Open';
      case 1: return 'On Process';
      case 2: return 'Completed';
      default: return 'Open';
    }
  }

  // Format date
  formatDate(date: string) {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  // Apply filter
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }
}