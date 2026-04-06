import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UserserviceService } from '../userservice.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-invoice-preview',
  templateUrl: './invoice-preview.component.html',
  styleUrls: ['./invoice-preview.component.css']
})
export class InvoicePreviewComponent implements OnInit {

  invoiceId: any;
  pdfUrl!: SafeResourceUrl;

  constructor(
    private route: ActivatedRoute,
    private dataService: UserserviceService,
    private sanitizer: DomSanitizer,
    private http: HttpClient
  ) { }

  ngOnInit() {
    this.invoiceId = this.route.snapshot.paramMap.get('id');
    this.loadPreview(); // ✅ IMPORTANT
  }

  // ✅ LOAD PREVIEW WITH TOKEN
  loadPreview() {
    const token = localStorage.getItem('token');

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.get(
      this.dataService.baseUrl + '/projects/invoice/preview/' + this.invoiceId,
      {
        headers: headers,
        responseType: 'blob'
      }
    ).subscribe({
      next: (res: Blob) => {
        const blob = new Blob([res], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);

        this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
      },
      error: (err) => {
        console.error('Preview load failed:', err);
        alert('Failed to load PDF preview');
      }
    });
  }

  // ✅ DOWNLOAD FUNCTION (already correct)
  downloadPdf() {
    this.dataService.downloadInvoice(this.invoiceId).subscribe((res: Blob) => {

      const blob = new Blob([res], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = 'invoice_' + this.invoiceId + '.pdf';
      a.click();

      window.URL.revokeObjectURL(url);
    });
  }
}