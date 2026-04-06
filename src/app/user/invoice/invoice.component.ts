import { Component, OnInit } from '@angular/core';
import { UserserviceService } from '../userservice.service';
import { Router } from '@angular/router';

interface InvoiceList {
    id: number;
    invoice_no: string;
    client_name: string;
    invoice_date: string;
}

@Component({
    selector: 'app-invoice',
    templateUrl: './invoice.component.html',
    styleUrls: ['./invoice.component.css']
})
export class InvoiceComponent implements OnInit {

    constructor(
        private dataService: UserserviceService,
        private router: Router
    ) { }
    view: 'list' | 'create' | 'view' = 'list';
    mode: 'create' | 'edit' = 'create';
    invoices: InvoiceList[] = [];
    totalInvoices = 0;

    // ================= COMMON DATA =================
    selectedInvoice: any = {};
    invoiceItems: any[] = [];

    clients: any[] = [];
    company: any = {};

    ngOnInit() {
        this.loadInvoices();
    }

    // ================= LIST API =================
    loadInvoices() {
        this.dataService.getInvoiceList().subscribe((res: any) => {
            if (res && res[0]?.status === 1) {
                this.invoices = res[0].invoices || [];
                this.totalInvoices = this.invoices.length;
            } else {
                this.invoices = [];
            }
        });
    }

    // ================= VIEW API =================
    viewInvoice(inv: InvoiceList) {
        const payload = { invoice_id: inv.id };

        this.dataService.viewInvoice(payload).subscribe((res: any) => {
            if (res && res[0]?.status === 1) {

                this.selectedInvoice = res[0].invoice || {};
                this.invoiceItems = res[0].items || [];

                // ✅ CALL PREVIEW API FOR COMPANY
                this.loadPreviewData();

                this.view = 'view';
            } else {
                this.selectedInvoice = {};
                this.invoiceItems = [];
                this.company = {};
            }
        });
    }

    // ================= CREATE INIT =================
    openCreate() {
        this.mode = 'create';
        this.view = 'create';

        this.selectedInvoice = {
            client_id: null,
            client_name: '',
            address: '',
            gst_number: '',
            invoice_no: '',
            order_no: '',
            invoice_date: '',
            gst_paid_date: '',
            client_paid_date: '',
            grand_total_in_words: ''
        };

        this.invoiceItems = [
            {
                description: '',
                sa_code: '',
                qty: 1,
                rate: 0
            }
        ];

        this.loadClients();
        this.loadPreviewData();
    }

    // ================= CLIENT API =================
    loadClients() {
        this.dataService.getClients({}).subscribe((res: any) => {
            if (res && res[0]?.status === 1) {
                this.clients = res[0].clients || [];
            }
        });
    }

    // ================= PREVIEW API =================
    loadPreviewData() {
        this.dataService.getPreview({}).subscribe((res: any) => {
            if (res && res[0]?.status === 1) {

                // ✅ Only set company in VIEW mode
                if (this.view === 'view') {
                    this.company = res[0].company || {};
                }

                // ✅ Only set invoice_no/order_no in CREATE
                if (this.view === 'create') {
                    this.selectedInvoice.invoice_no = res[0].invoice_no;
                    this.selectedInvoice.order_no = res[0].order_no;
                    this.company = res[0].company || {};
                }
            }
        });
    }

    // ================= CLIENT CHANGE =================
    onClientChange() {
        const client = this.clients.find(
            c => c.id == this.selectedInvoice.client_id
        );

        if (client) {
            this.selectedInvoice.client_name = client.name;
            this.selectedInvoice.address = client.address;
            this.selectedInvoice.gst_number = client.gst_number ?? "N/A";
        }
    }

    // ================= ADD ITEM =================
    addItem() {
        this.invoiceItems.push({
            description: '',
            sa_code: '',
            qty: 1,
            rate: 0
        });
    }

    // ================= REMOVE ITEM =================
    removeItem(index: number) {
        this.invoiceItems.splice(index, 1);
    }

    // ================= CALCULATIONS =================
    getItemBase(item: any): number {
        return (item.qty || 0) * (item.rate || 0);
    }

    getCGST(item: any): number {
        return this.getItemBase(item) * 0.09;
    }

    getSGST(item: any): number {
        return this.getItemBase(item) * 0.09;
    }

    getItemTotal(item: any): number {
        return this.getItemBase(item) + this.getCGST(item) + this.getSGST(item);
    }

    // ================= TOTALS =================
    getTotalTaxable(): number {
        return this.invoiceItems.reduce((sum, item) => sum + this.getItemBase(item), 0);
    }

    getTotalCGST(): number {
        return this.invoiceItems.reduce((sum, item) => sum + this.getCGST(item), 0);
    }

    getTotalSGST(): number {
        return this.invoiceItems.reduce((sum, item) => sum + this.getSGST(item), 0);
    }

    // ================= GRAND TOTAL =================
    calculateGrandTotal(): string {
        let total = 0;

        this.invoiceItems.forEach(item => {
            total += this.getItemTotal(item);
        });

        this.updateTotalInWords(total); // ✅ AUTO UPDATE WORDS

        return total.toFixed(2);
    }

    // ================= NUMBER TO WORDS =================
    convertNumberToWords(amount: number): string {
        const ones = [
            '', 'One', 'Two', 'Three', 'Four', 'Five',
            'Six', 'Seven', 'Eight', 'Nine', 'Ten',
            'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen',
            'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
        ];

        const tens = [
            '', '', 'Twenty', 'Thirty', 'Forty',
            'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
        ];

        const numToWords = (num: number): string => {
            if (num < 20) return ones[num];
            if (num < 100)
                return tens[Math.floor(num / 10)] + ' ' + ones[num % 10];
            if (num < 1000)
                return ones[Math.floor(num / 100)] + ' Hundred ' + numToWords(num % 100);
            if (num < 100000)
                return numToWords(Math.floor(num / 1000)) + ' Thousand ' + numToWords(num % 1000);
            if (num < 10000000)
                return numToWords(Math.floor(num / 100000)) + ' Lakh ' + numToWords(num % 100000);
            return numToWords(Math.floor(num / 10000000)) + ' Crore ' + numToWords(num % 10000000);
        };

        if (!amount) return '';

        const rupees = Math.floor(amount);
        const paise = Math.round((amount - rupees) * 100);

        let words = numToWords(rupees) + ' Rupees';

        if (paise > 0) {
            words += ' and ' + numToWords(paise) + ' Paise';
        }

        return words.trim() + ' Only';
    }

    // ================= UPDATE WORDS =================
    updateTotalInWords(total: number) {
        this.selectedInvoice.grand_total_in_words = this.convertNumberToWords(total);
    }

    // ================= CREATE API =================
    submitInvoice() {

        const payload = {
            invoice_id: this.selectedInvoice.id, // ✅ only for update
            client_id: this.selectedInvoice.client_id,
            invoice_date: this.selectedInvoice.invoice_date,
            gst_paid_date: this.selectedInvoice.gst_paid_date,
            client_paid_date: this.selectedInvoice.client_paid_date,
            grand_total_in_words: this.selectedInvoice.grand_total_in_words,
            items: this.invoiceItems.map(item => ({
                description: item.description,
                sa_code: item.sa_code,
                qty: item.qty,
                rate: item.rate
            }))
        };

        // ✅ CHECK MODE
        const apiCall = this.selectedInvoice.id
            ? this.dataService.updateInvoice(payload)
            : this.dataService.createInvoice(payload);

        apiCall.subscribe((res: any) => {
            if (res && res[0]?.status === 1) {

                alert(this.selectedInvoice.id ? 'Invoice Updated' : 'Invoice Created');

                this.goBack();
                this.loadInvoices();
            }
        });
    }

    downloadInvoicePdf(id: number) {
        this.dataService.downloadInvoice(id).subscribe((res: Blob) => {

            const blob = new Blob([res], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = 'invoice_' + id + '.pdf';
            a.click();

            window.URL.revokeObjectURL(url);
        }, error => {
            console.error('Download failed:', error);
            alert('Failed to download PDF');
        });
    }

    //  edit invoice

    editInvoice(inv: InvoiceList) {
        const payload = { invoice_id: inv.id };

        this.dataService.viewInvoice(payload).subscribe((res: any) => {
            if (res && res[0]?.status === 1) {

                this.selectedInvoice = res[0].invoice || {};
                this.invoiceItems = res[0].items || [];

                // ✅ Set mode
                this.mode = 'edit';
                this.view = 'create';

                // ✅ Store ID for update
                this.selectedInvoice.id = inv.id;
            }
        });
    }

    // delete invice

    deleteInvoice(id: number) {

        if (!confirm('Are you sure you want to delete this invoice?')) {
            return;
        }

        const payload = { invoice_id: id };

        this.dataService.deleteInvoice(payload).subscribe((res: any) => {
            if (res && res[0]?.status === 1) {

                alert('Invoice Deleted Successfully');

                this.loadInvoices(); // refresh
            }
        }, error => {
            console.error('Delete failed:', error);
            alert('Failed to delete invoice');
        });
    }

    // ================= BACK =================
    goBack() {
        this.view = 'list';
    }
}