// import { Component, OnInit, ViewChild } from '@angular/core';
// import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// import { MatPaginator } from '@angular/material/paginator';
// import { MatTableDataSource } from '@angular/material/table';
// import Swal from 'sweetalert2';
// import { UserserviceService } from '../userservice.service';

// @Component({
//   selector: 'app-note-sheet',
//   templateUrl: './note-sheet.component.html',
//   styleUrls: ['./note-sheet.component.css']
// })
// export class NoteSheetComponent implements OnInit {
//   visible = true; // true = view table, false = add form
//   loading = false;
//   showAllNotesModal = false; // Modal for showing all notes
//   selectedProject: any = null;
//   allProjectNotes: any[] = [];

//   // Form - Simplified to only 3 fields
//   NoteForm: FormGroup;

//   // Table
//   displayedColumns: string[] = ['sno', 'project_name', 'latest_note', 'added_by', 'action'];
//   dataSource: any;
//   @ViewChild(MatPaginator) paginator!: MatPaginator;

//   // Projects dropdown
//   projects: any[] = [];

//   // Latest notes per project
//   latestNotesPerProject: any[] = [];

//   // Get logged in employee ID from localStorage
//   loggedInEmployeeId: number = 0;
//   loggedInEmployeeName: string = '';

//   constructor(
//     private fb: FormBuilder,
//     private service: UserserviceService
//   ) {
//     // Simplified form - only 3 fields as per API
//     this.NoteForm = this.fb.group({
//       project_id: ['', Validators.required],
//       title: ['', Validators.required],
//       description: ['', Validators.required]
//     });

//     // Get logged in employee data from localStorage
//     const userData = localStorage.getItem('user_data');
//     console.log('User Data from localStorage:', userData);

//     if (userData) {
//       const user = JSON.parse(userData);
//       this.loggedInEmployeeId = user.id || user.employee_id || user.emp_id || user.user_id || 0;
//       this.loggedInEmployeeName = user.name || user.employee_name || user.username || '';
//       console.log('Logged In Employee ID:', this.loggedInEmployeeId);
//       console.log('Logged In Employee Name:', this.loggedInEmployeeName);
//     } else {
//       this.loggedInEmployeeId = 363;
//       this.loggedInEmployeeName = 'MONALISHA PADHI';
//       console.log('Using default employee ID:', this.loggedInEmployeeId);
//     }
//   }

//   ngOnInit() {
//     this.fetchProjects();
//     this.fetchAllNotes();
//   }

//   // Toggle between Add and View
//   onBtnclick() {
//     this.visible = !this.visible;
//     if (this.visible) {
//       this.resetForm();
//       this.fetchAllNotes();
//     }
//   }

//   // Fetch projects for dropdown
//   fetchProjects() {
//     this.service.fetchProjectsForNote().subscribe({
//       next: (response: any) => {
//         if (response && response[0]) {
//           this.projects = response[0];
//         }
//       },
//       error: (error) => {
//         console.error('Error fetching projects:', error);
//       }
//     });
//   }

//   // Fetch all notes and group by project with latest note
//   fetchAllNotes() {
//     this.loading = true;
//     this.service.fetchNoteSheets().subscribe({
//       next: (response: any) => {
//         this.loading = false;
//         console.log('API Response:', response);

//         if (response && response[0]) {
//           const allNotes = response[0];
//           console.log('All Notes:', allNotes);

//           // Group notes by project_id and get the latest note for each project
//           const projectMap = new Map();

//           allNotes.forEach((note: any) => {
//             const projectId = note.project_id;
//             if (!projectMap.has(projectId)) {
//               projectMap.set(projectId, {
//                 project_id: projectId,
//                 project_name: note.project_name,
//                 project_code: note.project_code,
//                 latest_note: note.description,
//                 latest_note_title: note.title,
//                 latest_note_date: note.note_date,
//                 added_by: note.employee_name,
//                 added_by_id: note.employee_id,
//                 all_notes: []
//               });
//             }

//             // Add note to all_notes array for this project
//             const projectData = projectMap.get(projectId);
//             projectData.all_notes.push(note);
//           });

//           // For each project, sort notes by date (newest first) and set latest note
//           this.latestNotesPerProject = Array.from(projectMap.values()).map(project => {
//             // Sort all notes by date (newest first) and then by created_at
//             project.all_notes.sort((a: any, b: any) => {
//               const dateCompare = new Date(b.note_date).getTime() - new Date(a.note_date).getTime();
//               if (dateCompare !== 0) return dateCompare;
//               return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
//             });

//             // Get the latest note
//             const latestNote = project.all_notes[0];
//             project.latest_note = latestNote.description;
//             project.latest_note_title = latestNote.title;
//             project.latest_note_date = latestNote.note_date;
//             project.added_by = latestNote.employee_name;
//             project.added_by_id = latestNote.employee_id;

//             return project;
//           });

//           console.log('Latest Notes Per Project:', this.latestNotesPerProject);

//           // Set table data
//           this.dataSource = new MatTableDataSource(this.latestNotesPerProject);
//           this.dataSource.paginator = this.paginator;
//         } else {
//           this.dataSource = new MatTableDataSource([]);
//         }
//       },
//       error: (error) => {
//         this.loading = false;
//         console.error('Error fetching notes:', error);
//         Swal.fire('Error', 'Failed to load notes', 'error');
//       }
//     });
//   }

//   // Fetch notes for a specific project (when View button is clicked)
//   fetchNotesByProject(projectId: number) {
//     this.loading = true;
//     this.service.fetchNoteSheetsByProject(projectId).subscribe({
//       next: (response: any) => {
//         this.loading = false;
//         console.log('Project Notes Response:', response);

//         if (response && response[0]) {
//           this.allProjectNotes = response[0];
//           // Sort notes by date (newest first)
//           this.allProjectNotes.sort((a: any, b: any) => {
//             const dateCompare = new Date(b.note_date).getTime() - new Date(a.note_date).getTime();
//             if (dateCompare !== 0) return dateCompare;
//             return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
//           });
//           this.showAllNotesModal = true;
//         } else {
//           this.allProjectNotes = [];
//           this.showAllNotesModal = true;
//         }
//       },
//       error: (error) => {
//         this.loading = false;
//         console.error('Error fetching project notes:', error);
//         Swal.fire('Error', 'Failed to load project notes', 'error');
//       }
//     });
//   }

//   // Open modal to view all notes of a project
//   viewAllNotes(project: any) {
//     this.selectedProject = project;
//     this.fetchNotesByProject(project.project_id);
//   }

//   // Close modal
//   closeModal() {
//     this.showAllNotesModal = false;
//     this.selectedProject = null;
//     this.allProjectNotes = [];
//   }

//   // Add new note sheet
//   insertNote() {
//     if (this.NoteForm.invalid) {
//       Swal.fire('Error', 'Please fill all required fields', 'error');
//       return;
//     }

//     this.loading = true;
//     const formData = this.NoteForm.value;

//     this.service.addNoteSheet(formData).subscribe({
//       next: (response: any) => {
//         this.loading = false;
//         if (response && response[0]?.status === 1) {
//           Swal.fire('Success', response[0].message || 'Note sheet added successfully', 'success');
//           this.resetForm();
//           this.visible = true;
//           this.fetchAllNotes(); // Refresh the list
//         } else {
//           Swal.fire('Error', 'Failed to add note sheet', 'error');
//         }
//       },
//       error: (error) => {
//         this.loading = false;
//         console.error('Error adding note:', error);
//         Swal.fire('Error', error.error?.message || 'Failed to add note sheet', 'error');
//       }
//     });
//   }

//   // Reset form
//   resetForm() {
//     this.NoteForm.reset({
//       project_id: '',
//       title: '',
//       description: ''
//     });
//   }

//   // Format date
//   formatDate(date: string) {
//     if (!date) return '';
//     return new Date(date).toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'short',
//       day: 'numeric'
//     });
//   }

//   // Format datetime
//   formatDateTime(dateTime: string) {
//     if (!dateTime) return '';
//     return new Date(dateTime).toLocaleString('en-US', {
//       year: 'numeric',
//       month: 'short',
//       day: 'numeric',
//       hour: '2-digit',
//       minute: '2-digit'
//     });
//   }

//   // Apply filter
//   applyFilter(event: Event) {
//     const filterValue = (event.target as HTMLInputElement).value;
//     if (this.dataSource) {
//       this.dataSource.filter = filterValue.trim().toLowerCase();
//     }
//   }
// }
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { UserserviceService } from '../userservice.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-note-sheet',
  templateUrl: './note-sheet.component.html',
  styleUrls: ['./note-sheet.component.css']
})
export class NoteSheetComponent implements OnInit {
  visible = true; // true = view table, false = add form
  showDetails = false; // true = show notes details page, false = show table
  loading = false;

  // Form
  NoteForm: FormGroup;

  // Table
  displayedColumns: string[] = ['sno', 'project_name', 'latest_note', 'added_by', 'action'];
  dataSource: any;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  // Projects dropdown
  projects: any[] = [];

  // Notes details variables
  selectedProjectId: number = 0;
  selectedProjectName: string = '';
  notesList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private service: UserserviceService
  ) {
    this.NoteForm = this.fb.group({
      project_id: ['', Validators.required],
      title: ['', Validators.required],
      description: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.fetchProjects();
    this.fetchNotes();
  }

  // Toggle between Add and View
  onBtnclick() {
    this.visible = !this.visible;
    this.showDetails = false; // Reset details view when toggling
    if (!this.visible) {
      const today = new Date().toISOString().split('T')[0];
      this.NoteForm.patchValue({ note_date: today });
    } else {
      this.resetForm();
      this.fetchNotes();
    }
  }

  // Go back to table view from details view
  goBackToTable() {
    this.showDetails = false;
    this.fetchNotes(); // Refresh the table
  }

  // Fetch projects for dropdown
  fetchProjects() {
    this.service.fetchProjectsForNote().subscribe({
      next: (response: any) => {
        if (response && response[0]) {
          this.projects = response[0];
        }
      },
      error: (error) => {
        console.error('Error fetching projects:', error);
      }
    });
  }

  // Fetch all notes for table view
  fetchNotes() {
    this.loading = true;
    this.service.fetchNoteSheets().subscribe({
      next: (response: any) => {
        this.loading = false;
        if (response && response[0]) {
          // Transform data for table view
          const transformedData = this.transformNotesForTable(response[0]);
          this.dataSource = new MatTableDataSource(transformedData);
          this.dataSource.paginator = this.paginator;
        } else {
          this.dataSource = new MatTableDataSource([]);
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error fetching notes:', error);
        Swal.fire('Error', 'Failed to load notes', 'error');
      }
    });
  }

  // Transform notes data for table view
  transformNotesForTable(notes: any[]) {
    const projectMap = new Map();

    notes.forEach(note => {
      if (!projectMap.has(note.project_id)) {
        projectMap.set(note.project_id, {
          project_id: note.project_id,
          project_name: note.project_name,
          project_code: note.project_code,
          latest_note: note.description,
          latest_note_title: note.title,
          latest_note_date: note.note_date,
          added_by: note.employee_name,
          all_notes: []
        });
      }

      const project = projectMap.get(note.project_id);
      project.all_notes.push(note);

      // Update latest note if this note is newer
      if (new Date(note.note_date) > new Date(project.latest_note_date)) {
        project.latest_note = note.description;
        project.latest_note_title = note.title;
        project.latest_note_date = note.note_date;
        project.added_by = note.employee_name;
      }
    });

    return Array.from(projectMap.values());
  }

  // Fetch all notes for a specific project (for details view)
  viewAllNotes(project: any) {
    this.selectedProjectId = project.project_id;
    this.selectedProjectName = project.project_name;
    this.loading = true;

    this.service.fetchNoteSheetsByProject(project.project_id).subscribe({
      next: (response: any) => {
        this.loading = false;
        if (response && response[0]) {
          this.notesList = response[0];
          this.showDetails = true;
        } else {
          this.notesList = [];
          this.showDetails = true;
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error fetching notes:', error);
        Swal.fire('Error', 'Failed to load notes', 'error');
      }
    });
  }

  // Add new note sheet
  insertNote() {
    if (this.NoteForm.invalid) {
      Swal.fire('Error', 'Please fill all required fields', 'error');
      return;
    }

    this.loading = true;
    const formData = this.NoteForm.value;
    formData.note_date = new Date().toISOString().split('T')[0];
    formData.status = 1;
    formData.show_to = 0;

    this.service.addNoteSheet(formData).subscribe({
      next: (response: any) => {
        this.loading = false;
        if (response && response[0]?.status === 1) {
          Swal.fire('Success', response[0].message || 'Note sheet added successfully', 'success');
          this.resetForm();
          this.visible = true;
          this.fetchNotes();
        } else {
          Swal.fire('Error', 'Failed to add note sheet', 'error');
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error adding note:', error);
        Swal.fire('Error', error.error?.message || 'Failed to add note sheet', 'error');
      }
    });
  }

  // Reset form
  resetForm() {
    this.NoteForm.reset();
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

  formatDateTime(date: string) {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  getShowToLabel(showTo: number): string {
    switch (showTo) {
      case 0: return 'Everyone';
      case 1: return 'Admin Only';
      case 2: return 'Project Manager Only';
      default: return 'Everyone';
    }
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  // Export notes as PDF for a specific project
  exportNotesToPDF(project: any) {
    Swal.fire({
      title: 'Export Notes',
      text: `Are you sure you want to download notes for "${project.project_name}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Download',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.loading = true;

        this.service.downloadNotesPDF(project.project_id).subscribe({
          next: (blob: Blob) => {
            this.loading = false;

            // Create a download link
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;

            // Set filename with project name and date
            const fileName = `${project.project_name}_notes_${new Date().toISOString().split('T')[0]}.pdf`;
            a.download = fileName;

            // Trigger download
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);

            Swal.fire('Success', 'PDF downloaded successfully!', 'success');
          },
          error: (error) => {
            this.loading = false;
            console.error('Error downloading PDF:', error);
            Swal.fire('Error', 'Failed to download PDF. Please try again.', 'error');
          }
        });
      }
    });
  }
}