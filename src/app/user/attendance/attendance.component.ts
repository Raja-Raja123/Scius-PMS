import { Component, Inject, ViewChild } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { Router } from '@angular/router';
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
import { DateAdapter } from '@angular/material/core';
@Component({
  selector: 'app-attendance',
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.css']
})
export class AttendanceComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  dataSource: MatTableDataSource<any> = new MatTableDataSource([]);
  months = [
    { name: 'January', value: 1 },
    { name: 'February', value: 2 },
    { name: 'March', value: 3 },
    { name: 'April', value: 4 },
    { name: 'May', value: 5 },
    { name: 'June', value: 6 },
    { name: 'July', value: 7 },
    { name: 'August', value: 8 },
    { name: 'September', value: 9 },
    { name: 'October', value: 10 },
    { name: 'November', value: 11 },
    { name: 'December', value: 12 },
  ];
  selectedYear: any;
  selectedMonth: number = new Date().getMonth() + 1;
  attendance: any;
  filterDate: Date | null = null;
  orglat: any;
  orglng: any;
  distance: any;
  distanceKm: any;
  searchKey: string = '';
  filteredEmployees: any[] = [];
  paginatedEmployees: any[] = [];
  pageSize = 30;
  pageIndex = 0;
  length = 0;
  displayedColumns: string[] = [
    'sno',
    'date',
    'Intime',
    // 'inCheck',
    // 'indist',
    'Outime',
    // 'outCheck',
    // 'outdist',
    'hours',
  ];
  financialYears: any;
  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router,
    private dateAdapter: DateAdapter<Date>
  ) {
    this.dateAdapter.setLocale('en-GB');
  }

  ngOnInit() {
    this.selectedYear = this.getCurrentYear();
    this.fetchAttendance();
    this.generateYears();
  }
  getCurrentYear(): number {
    return new Date().getFullYear();
  }
  generateYears(): void {
    this.financialYears = [];

    const startYear = 2023;
    const endYear = new Date().getFullYear() + 1;

    for (let year = startYear; year <= endYear; year++) {
      this.financialYears.push(year);
    }
  }
  fetchAttendance() {
    const empid = localStorage.getItem('empid');

    this.dataService.fetchAttendance(empid, this.selectedYear, this.selectedMonth).subscribe((res) => {
      this.attendance = res[0] || [];

      this.attendance.forEach((record: any) => {
        record.totalHours = this.calculateDuration(
          record.signIn,
          record.signout
        );
      });

      this.filteredEmployees = [...this.attendance];
      this.length = this.filteredEmployees.length;
      // this.pageIndex = 0;

      this.updatePaginatedData();
    });
  }
  applyFilter() {
    this.pageIndex = 0;
    this.fetchAttendance();
  }

  onMonthChange(event: any) {

    this.selectedMonth = event.value;
    this.pageIndex = 0;
    this.fetchAttendance();
  }
  onYearSelect() {
    this.fetchAttendance();
  }
  calculateDuration(signIn: string, signout: string): string {
    if (!signIn || !signout) return 'N/A';

    const signInDate = new Date(signIn);
    const signoutDate = new Date(signout);

    let diff = signoutDate.getTime() - signInDate.getTime();

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    return `${hours}h ${minutes}m ${seconds}s`;
  }

  // openMap(latitude: number, longitude: number) {
  //   const googleMapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
  //   window.open(googleMapsUrl, '_blank');
  // }
  private readonly EARTH_RADIUS_KM = 6371; // Earth's radius in km

  haversineDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): { distanceMeters: number; distanceKm: number } {
    const EARTH_RADIUS_KM = 6371; // Earth's radius in km
    const toRad = (angle: number) => (Math.PI / 180) * angle;

    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const lat1Rad = toRad(lat1);
    const lat2Rad = toRad(lat2);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1Rad) *
      Math.cos(lat2Rad) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    const distanceKm = EARTH_RADIUS_KM * c;
    return {
      distanceMeters: distanceKm * 1000, // Convert to meters
      distanceKm: distanceKm, // Distance in km
    };
  }

  isWithinAllowedDistance(employeeLat: number, employeeLon: number, element: any): boolean {
    const organizationLat = this.orglat; // Office latitude
    const organizationLon = this.orglng; // Office longitude
    const branchLat = element.branchLat;
    const branchLng = element.branchLng;
    const allowedRadius = 150; // Allowed radius in meters
    // console.log(employeeLat);
    // console.log(organizationLat);
    if (!employeeLat || !employeeLon) {
      return false; // Return false if no coordinates are available
    }
    if (branchLat && branchLng) {
      const { distanceMeters, distanceKm } = this.haversineDistance(
        employeeLat,
        employeeLon,
        branchLat,
        branchLng
      );

      this.distance = distanceMeters.toFixed(2);
      this.distanceKm = distanceKm.toFixed(4);
      return distanceMeters <= allowedRadius;
    }
    else {
      const { distanceMeters, distanceKm } = this.haversineDistance(
        employeeLat,
        employeeLon,
        organizationLat,
        organizationLon
      );

      this.distance = distanceMeters.toFixed(2);
      this.distanceKm = distanceKm.toFixed(4);

      // console.log(
      //   `Distance: ${distanceMeters.toFixed(2)} meters (${distanceKm.toFixed(
      //     4
      //   )} km)`
      // );

      return distanceMeters <= allowedRadius;
    }
  }
  applySearchFilter() {
    this.dataSource.filter = this.searchKey.trim().toLowerCase();
  }
  clearSearch() {
    this.searchKey = '';
    this.applySearchFilter();
  }
  applyFilters() {
    // Step 1: Apply search
    const searchLower = this.searchKey.trim().toLowerCase();
    this.filteredEmployees = this.attendance.filter(emp => emp.Name?.toLowerCase().includes(searchLower)
    );

    this.length = this.filteredEmployees.length;
    this.updatePaginatedData();
  }
  updatePaginatedData() {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;

    this.paginatedEmployees = this.filteredEmployees.slice(startIndex, endIndex);
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePaginatedData();
  }

}
