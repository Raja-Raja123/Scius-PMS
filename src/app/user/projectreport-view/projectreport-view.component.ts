import { Component, Inject, ViewChild } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import {
  FormControl,
  FormGroup,
  Validators,
  FormBuilder,
  ReactiveFormsModule,
  FormArray,
} from '@angular/forms';
import { UserserviceService } from '../userservice.service';
import { first } from 'rxjs';
import Swal from 'sweetalert2';
import { MatTableDataSource } from '@angular/material/table';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DateAdapter } from '@angular/material/core'
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
@Component({
  selector: 'app-projectreport-view',
  templateUrl: './projectreport-view.component.html',
  styleUrls: ['./projectreport-view.component.css']
})
export class ProjectreportViewComponent {
  constructor(private router: Router, private route: ActivatedRoute, private dataService: UserserviceService) { }
  projectData: any;
  summary: any = null;
  estimationData: any[] = [];
  expenseData: any[] = [];
  teamData: any[] = [];
  projectDetails: any;
  ngOnInit(): void {

    this.fectchprojectreportDetails();
  }
  fectchprojectreportDetails() {
    const id = this.route.snapshot.params['id'];
    this.dataService.fectchprojectreportDetails(id).subscribe((res: any) => {
      if (res && res.length > 0) {
        const data = res[0];
        this.projectDetails = data;
        this.summary = data.summary;
        this.estimationData = data.estimationData;
        this.expenseData = data.expenseData;
        this.teamData = data.teamData;
      }
    });
  }


  downloadPLPDF() {
    const id = this.route.snapshot.params['id'];
    this.dataService.downloadPLPDF(id).subscribe(
      (response) => {
        const blob = new Blob([response], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `project_${id}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        Swal.fire({
          icon: 'success',
          title: 'PDF downloaded successfully',
          toast: true,
          position: 'top-end',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        });
      },
      (error) => {
        console.error('Error downloading PDF:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error Downloading PDF',
          text: error.message || 'An unexpected error occurred.',
          toast: true,
          position: 'top-end',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        });

      }
    );
  }
  // downloadPLPDF() {
  //   const DATA: any = document.getElementById('reportContent');
  //   const options = {
  //     background: 'white',
  //     scale: 2, // Increase scale for better quality
  //     useCORS: true, // Ensure cross-origin images are rendered
  //   };

  //   html2canvas(DATA, options).then((canvas) => {
  //     const img = canvas.toDataURL('image/PNG');

  //     const pdf = new jsPDF('p', 'mm', 'a4');
  //     const pageWidth = pdf.internal.pageSize.getWidth();
  //     const pageHeight = pdf.internal.pageSize.getHeight();
  //     const imgWidth = pageWidth - 20; // Add margins
  //     const imgHeight = (canvas.height * imgWidth) / canvas.width;

  //     let heightLeft = imgHeight;
  //     let position = 10; // Start position with margin

  //     // Add header
  //     pdf.setFontSize(18);
  //     pdf.text('Project Report', 10, 8);
  //     pdf.setFontSize(12);
  //     pdf.text(`Project Name: ${this.summary?.project_name || 'N/A'}`, 10, 15);

  //     // Add image
  //     pdf.addImage(img, 'PNG', 10, position, imgWidth, imgHeight);
  //     heightLeft -= pageHeight;

  //     // Add footer
  //     const addFooter = (pdf) => {
  //       pdf.setFontSize(10);
  //       pdf.text(`Generated on: ${new Date().toLocaleString()}`, 10, pageHeight - 10);
  //       pdf.text(`Page ${pdf.internal.getNumberOfPages()}`, pageWidth - 20, pageHeight - 10);
  //     };

  //     addFooter(pdf);

  //     // Add additional pages if needed
  //     while (heightLeft > 0) {
  //       pdf.addPage();
  //       position = heightLeft - imgHeight;
  //       pdf.addImage(img, 'PNG', 10, position, imgWidth, imgHeight);
  //       heightLeft -= pageHeight;
  //       addFooter(pdf);
  //     }

  //     pdf.save(`${this.summary?.project_name || 'Project_Report'}.pdf`);
  //   });
  // }


}
