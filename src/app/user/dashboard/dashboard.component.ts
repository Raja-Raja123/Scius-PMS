import { Component, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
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
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';
import { Url } from 'src/app/url/url';
import { Color, ScaleType, LegendPosition } from '@swimlane/ngx-charts';
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  imgUrl = Url.Url;
  organization: any;
  ongoingProjectcount: any;
  totalprojectcount: any;
  totalemployees: any;
  monthwiseproject: any;
  deptwiseproject: any;
  totalclients: any;
  pendingjobs: any;
  attendancedatayesterday: any;
  taskdata: any;
  newjobs: any;
  completedproject: any;
  orgdata: any; orgstatus: any;
  role: any;
  greeting: string = '';
  registerCount: any;
  postdata: any;
  assignedpmproject: any;
  pending_projectspm: any;
  teamtimesheetcount: any;
  total_employees: any;
  weekly_timesheet_count: any;
  totalprojectbyBD: any
  approvedproject: any;
  pendingproject: any;
  projectvalue: any;
  empid: any;
  today_absent_count: any;
  today_present_count: any;
  totalcriticalproject: any;

  workingHours = 9;
  remainingTimeInSeconds: number = 0;
  signInTime: Date | null = null;
  timer: any;
  timeUp: any;
  lat: any;
  lng: any;
  status: any;
  msg: any;
  isSignedIn: boolean = false;
  isDisabled: boolean = false;
  isDisabled1: boolean = false;
  constructor(
    private fb: FormBuilder,
    private dataService: UserserviceService,
    private router: Router
  ) { }

  ngOnInit() {
    this.role = Number(localStorage.getItem('role'));
    this.empid = localStorage.getItem('empid');

    if (this.role === 2) {
      this.selectDashboarddata();
    } else if (this.role === 3) {
      this.selectPMDashboarddata();
    } else if (this.role === 4) {
      this.selectHRDashboarddata();
    }
    else if (this.role === 5) {
      this.selectBDDashboarddata();
    }
    else if (this.role === 6) {
      this.selectFinanceDashboarddata();
    }
    else if (this.role === 0) {
      this.selectEmpDashboarddata();
    }
    else {
      console.warn('No dashboard API defined for this role');
      return;
    }

    this.setGreeting();
    this.dataService.getSigninStatus(this.empid).subscribe((data) => {
      this.status = data[0][0].status;
      if (this.status == 1) {
        this.isSignedIn = true;

        const signInTimeString = data[0][0].signIn;
        const signInTime = new Date(signInTimeString.replace(' ', 'T'));

        const currentTime = new Date();
        const workingHours = this.workingHours;
        console.log(workingHours);
        const elapsedTimeInSeconds = Math.floor(
          (currentTime.getTime() - signInTime.getTime()) / 1000
        );
        const totalAllowedTimeInSeconds = (workingHours) * 60 * 60;
        console.log(totalAllowedTimeInSeconds)
        this.remainingTimeInSeconds =
          totalAllowedTimeInSeconds - elapsedTimeInSeconds;

        if (this.remainingTimeInSeconds < 0) {
          this.remainingTimeInSeconds = 0;
        }

        this.startTimer();
      }

    });
  }
  selectPMDashboarddata() {

    this.dataService
      .selectPMDashboarddata()
      .subscribe((data) => {
        this.totalprojectcount = data[0].total_projects || 0;
        this.ongoingProjectcount = data[0].pending_projects || 0;
        this.completedproject = data[0].completed_projects;
        this.teamtimesheetcount = data[0].current_week_timesheet_count;
        this.assignedpmproject = data[0].current_year_projects;
        this.pending_projectspm = data[0].pm_pending_projects;
        this.multi = [
          {
            name: 'Projects',
            series: this.monthwiseproject.map((item: any) => ({
              name: item.month_name,
              value: item.project_count
            }))
          }
        ];
      });
  }
  selectHRDashboarddata() {
    this.dataService
      .selectHRDashboarddata()
      .subscribe((data) => {
        this.total_employees = data[0].total_employees || 0;
        this.weekly_timesheet_count = data[0].weekly_timesheet_count || 0;
        this.totalemployees = data[0].total_employees || 0;
        this.newjobs = data[0].new_job_requests;
        this.today_present_count = data[0].today_present_count;
        this.today_absent_count = data[0].today_absent_count;
        this.monthwiseproject = data[0].monthly_projects;
        this.deptwiseproject = data[0].department_wise_projects;
        const employeeProjectCounts = data[0].employee_project_counts.map((item: any) => {

          const cleanName = item.employee_name.replace(/^Mr\.?\s*/i, '').trim();
          const words = cleanName.split(' ');
          const shortName = words.slice(0, 2).join(' ');
          return {
            name: shortName,
            value: item.project_count
          };
        });

        this.employeeProjectData = [
          {
            name: 'Employees',
            series: employeeProjectCounts
          }
        ];
        this.performancedata = data[0].performance_graph;
        const assignedSeries = [];
        const completedSeries = [];

        this.performancedata.forEach((item: any) => {
          assignedSeries.push({
            name: item.employee_name,
            value: item.assigned_task_count || 0
          });

          completedSeries.push({
            name: item.employee_name,
            value: item.completed_task_count || 0
          });
        });


        this.multi = [
          {
            name: 'Assigned Tasks',
            series: assignedSeries
          },
          {
            name: 'Completed Tasks',
            series: completedSeries
          }
        ];
        this.xAxisLabel = 'Employee Name';
        this.yAxisLabel = 'Task Count';

      });
  }
  selectBDDashboarddata() {

    this.dataService
      .selectBDDashboarddata()
      .subscribe((data) => {
        this.totalprojectbyBD = data[0].total_projects || 0;
        this.approvedproject = data[0].active_projects || 0;
        this.pendingproject = data[0].inactive_projects;
        this.projectvalue = data[0].current_month_value;
        this.newjobs = data[0].new_job_requests;
        this.monthwiseproject = data[0].monthly_projects;

        this.multi = [
          {
            name: 'Projects',
            series: this.monthwiseproject.map((item: any) => ({
              name: item.month_name,
              value: item.project_count
            }))
          }
        ];
      });
  }
  assignedprojectcount: any;
  assignedtaskcount: any;
  monthlyattendance: any;
  monthlyleave: any;
  tasks: any;
  performancedata: any;
  selectEmpDashboarddata() {
    this.dataService
      .selectEmpDashboarddata()
      .subscribe((data) => {
        this.assignedprojectcount = data[0].total_projects || 0;
        this.assignedtaskcount = data[0].weekly_assigned_task_count || 0;
        this.monthlyattendance = data[0].total_employees || 0;
        this.monthlyleave = data[0].new_job_requests;
        this.tasks = data[0].weekly_task_list;
        this.performancedata = data[0].performance_graph;
        this.weekly_timesheet_count = data[0].weekly_timesheet_count;
        const assignedSeries = [];
        const completedSeries = [];

        this.performancedata.forEach((item: any) => {
          assignedSeries.push({
            name: item.month_name,
            value: item.assigned_task_count || 0
          });

          completedSeries.push({
            name: item.month_name,
            value: item.completed_task_count || 0
          });
        });

        this.multi = [
          {
            name: 'Assigned Tasks',
            series: assignedSeries
          },
          {
            name: 'Completed Tasks',
            series: completedSeries
          }
        ];

      });
  }
  departwiseproject: any
  selectFinanceDashboarddata() {
    this.dataService
      .selectFinanceDashboarddata()
      .subscribe((data) => {
        this.totalprojectcount = data[0].total_projects || 0;
        this.ongoingProjectcount = data[0].ongoing_projects || 0;
        this.completedproject = data[0].completed_projects;
        this.departwiseproject = data[0].department_wise_revenue;
        this.multi = [
          {
            name: 'Projects',
            series: this.departwiseproject.map((item: any) => ({
              name: item.department_name,
              value: item.project_count
            }))
          }
        ];
      });

  }
  selectDashboarddata() {

    this.dataService
      .selectDashboarddata()
      .subscribe((data) => {


        this.totalprojectcount = data[0].total_projects || 0;
        this.ongoingProjectcount = data[0].ongoing_projects || 0;
        this.totalcriticalproject = data[0].critical_projects || 0;
        this.newjobs = data[0].new_job_requests;
        this.pendingjobs = data[0].pm_pending_projects;
        this.completedproject = data[0].completed_projects;
        // this.totalclients = data[0].total_clients;
        this.monthwiseproject = data[0].monthly_projects;
        this.deptwiseproject = data[0].department_projects;
        this.multi = [
          {
            name: 'Projects',
            series: this.monthwiseproject.map((item: any) => ({
              name: item.month_name,
              value: item.project_count
            }))
          }
        ];
        this.departmentProjects = this.deptwiseproject.map((dept: any) => ({
          name: dept.department_name,
          value: dept.project_count,
        }));
      });
  }
  isSidebarOpen = false;
  openMeetingSidebar() {
    if (this.orgstatus == 1 || this.orgstatus == 2) {
      this.router.navigate(['/locked']);
      return;
    }
    else {
      this.isSidebarOpen = !this.isSidebarOpen;
    }

  }
  getActionLabel(status: number): string {
    switch (status) {
      case 0:
        return 'New';
      case 1:
        return 'Completed';
      case 2:
        return 'In Progress';
      case 3:
        return 'Cancelled';
      default:
        return 'View';
    }
  }



  customOptions3: OwlOptions = {
    loop: true,
    mouseDrag: false,
    touchDrag: true,
    pullDrag: false,
    autoplay: true,
    animateOut: 'fadeOut',
    animateIn: 'fadeIn',
    autoplaySpeed: 3000,
    dots: false,
    margin: 5,
    nav: false,
    responsive: {
      0: {
        items: 2,
      },
      400: {
        items: 2,
      },
      760: {
        items: 2,
      },
      1000: {
        items: 2,
      },
    },
  };

  setGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) {
      this.greeting = 'Good Morning';
    } else if (hour < 18) {
      this.greeting = 'Good Afternoon';
    } else if (hour < 21) {
      this.greeting = 'Good Evening';
    } else {
      this.greeting = 'Good Night';
    }
  }

  removeValue() {
    if (confirm('Are you sure to Logout?')) {
      localStorage.removeItem('Admin');
      localStorage.clear();
      this.router.navigate(['/Admin']);
    } else {
    }
  }
  padTime(time: number): string {
    return time < 10 ? `0${time}` : `${time}`;
  }
  formatDateTime(date: Date): string {
    const pad = (n: number) => n.toString().padStart(2, '0');
    const day = pad(date.getDate());
    const month = pad(date.getMonth() + 1);
    const year = date.getFullYear();
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());
    return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
  }
  formatTime(value: number): string {
    const hours = Math.floor(value / 100);
    const minutes = value % 100;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }
  signIn() {
    this.isDisabled = true;
    if (!this.isSignedIn) {
      const userId = this.empid;
      const currentDateTime = new Date();
      const formattedDateTime = this.formatDateTime(currentDateTime);
      let ipAddress: string;

      this.getIpAddress()
        .then((ip) => {
          ipAddress = ip;

          return this.getCurrentLocation();
        })
        .then((location) => {
          // Send data to backend
          this.dataService
            .attendanceSignin(
              userId,
              formattedDateTime,
              this.lat,
              this.lng,
              ipAddress
            )
            .subscribe(
              (response) => {
                this.msg = response[0].message;
                this.status = response[0].status;

                if (this.status == 1) {
                  this.isSignedIn = true;
                  this.signInTime = currentDateTime;
                  this.remainingTimeInSeconds = Number(this.workingHours) * 60 * 60; // Initialize timer
                  this.timeUp = false;
                  this.startTimer();
                  localStorage.setItem(
                    'remainingTime',
                    this.remainingTimeInSeconds.toString()
                  );
                } else if (this.status == 0) {
                  Swal.fire('warning', this.msg, 'warning');
                }
              },
              (error) => {
                // Handle error
                console.error('Sign in failed', error);
              }
            );
        })
        .catch((error) => {
          console.error('Could not get location or IP', error);
        });
    }
  }

  getIpAddress(): Promise<string> {
    return new Promise((resolve, reject) => {
      fetch('https://api.ipify.org?format=json')
        .then((response) => response.json())
        .then((data) => {
          resolve(data.ip);
        })
        .catch((error) => {
          console.error('Error fetching IP address:', error);
          reject(error);
        });
    });
  }

  getCurrentLocation(): Promise<{ lat: number; lng: number }> {
    return new Promise((resolve, reject) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            if (position) {
              // console.log(
              //   'Latitude: ' +
              //     position.coords.latitude +
              //     ' Longitude: ' +
              //     position.coords.longitude
              // );
              const lat = position.coords.latitude;
              const lng = position.coords.longitude;
              this.lat = lat;
              this.lng = lng;
              const location = {
                lat,
                lng,
              };
              resolve(location);
            }
          },
          (error) => {
            console.error(error);
            alert(error.message);
          }
        );
      } else {
        reject('Geolocation is not supported by this browser.');
      }
    });
  }

  startTimer() {
    this.timer = setInterval(() => {
      if (this.remainingTimeInSeconds > 0) {
        this.remainingTimeInSeconds--;
      } else {
        this.timeUp = true; // Set time-up state
        clearInterval(this.timer); // Stop the timer
      }
    }, 1000); // Update every second
  }
  formatRemainingTime(): string {
    const hours = Math.floor(this.remainingTimeInSeconds / 3600);
    const minutes = Math.floor((this.remainingTimeInSeconds % 3600) / 60);
    const seconds = this.remainingTimeInSeconds % 60;

    return `${this.padTime(hours)}:${this.padTime(minutes)}:${this.padTime(
      seconds
    )}`;
  }
  // signOut() {
  //   this.isDisabled1 = true;
  //   if (this.isSignedIn) {
  //     const userId = this.empid;
  //     const currentDateTime = new Date();
  //     const formattedDateTime = this.formatDateTime(currentDateTime);
  //     let ipAddress: string;

  //     this.getIpAddress()
  //       .then((ip) => {
  //         ipAddress = ip;

  //         return this.getCurrentLocation();
  //       })
  //       .then((location) => {
  //         // Send data to backend
  //         this.dataService
  //           .attendanceSignOut(
  //             userId,
  //             formattedDateTime,
  //             this.lat,
  //             this.lng,
  //             ipAddress
  //           )
  //           .subscribe(
  //             (response) => {
  //               this.status = response[0].status;
  //               this.msg = response[0].message;
  //               if (this.status == 1) {
  //                 clearInterval(this.timer);
  //                 this.isSignedIn = false;
  //                 this.signInTime = null;
  //               } else if (this.status == 0) {
  //                 Swal.fire('warning', this.msg, 'warning');
  //               }
  //             },
  //             (error) => {
  //               // Handle error
  //               console.error('Sign Out failed', error);
  //             }
  //           );
  //       });
  //   }
  //   //   clearInterval(this.timer);
  //   //   this.isSignedIn = false;
  //   //   this.signInTime = null;
  //   //   this.remainingTimeInSeconds = 0; // Reset remaining time
  // }
 signOut() {
  if (!this.isSignedIn) return;

  const confirmLogout = confirm('Do you want to Clock Out?');

  if (!confirmLogout) return;

  this.isDisabled1 = true;

  const userId = this.empid;
  const currentDateTime = new Date();
  const formattedDateTime = this.formatDateTime(currentDateTime);
  let ipAddress: string;

  this.getIpAddress()
    .then((ip) => {
      ipAddress = ip;
      return this.getCurrentLocation();
    })
    .then(() => {
      this.dataService
        .attendanceSignOut(
          userId,
          formattedDateTime,
          this.lat,
          this.lng,
          ipAddress
        )
        .subscribe(
          (response) => {
            this.status = response[0].status;
            this.msg = response[0].message;

            if (this.status == 1) {
              clearInterval(this.timer);
              this.isSignedIn = false;
              this.signInTime = null;
              this.remainingTimeInSeconds = 0;

              // alert(this.msg); // normal success alert
            } else {
              this.isDisabled1 = false;
              Swal.fire('warning', this.msg, 'warning');
              // alert(this.msg); // warning alert
            }
          },
          (error) => {
            this.isDisabled1 = false;
            console.error('Sign Out failed', error);
            alert('Sign out failed. Please try again.');
          }
        );
    });
}


  view: [number, number] = [500, 500];
  fitContainer: boolean = true;

  // Chart options
  showXAxis = true;
  showYAxis = true;
  gradient = false;
  showLegend = false;
  showXAxisLabel = true;
  xAxisLabel = 'Month';
  showYAxisLabel = true;
  yAxisLabel = 'Projects';
  timeline = true;

  colorScheme = {
    name: 'myScheme',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#9370DB', '#87CEFA', '#FA8072', '#FF7F50', '#90EE90', '#9370DB'],
  };
  // Chart Data
  multi = [
    {
      name: 'Completed Projects',
      series: [
        { name: 'Jan', value: 25 },
        { name: 'Feb', value: 32 },
        { name: 'Mar', value: 40 },
        { name: 'Apr', value: 28 },
        { name: 'May', value: 50 },
        { name: 'Jun', value: 62 },
        { name: 'Jul', value: 48 },
        { name: 'Aug', value: 70 },
        { name: 'Sep', value: 65 },
        { name: 'Oct', value: 80 },
        { name: 'Nov', value: 75 },
        { name: 'Dec', value: 90 }
      ]
    },
    {
      name: 'Ongoing Projects',
      series: [
        { name: 'Jan', value: 15 },
        { name: 'Feb', value: 18 },
        { name: 'Mar', value: 20 },
        { name: 'Apr', value: 22 },
        { name: 'May', value: 28 },
        { name: 'Jun', value: 25 },
        { name: 'Jul', value: 30 },
        { name: 'Aug', value: 32 },
        { name: 'Sep', value: 28 },
        { name: 'Oct', value: 35 },
        { name: 'Nov', value: 38 },
        { name: 'Dec', value: 42 }
      ]
    }
  ];

  employeeProjectData = [
    {
      name: 'Employee Project Count',
      series: [
        { name: 'John', value: 8 },
        { name: 'Priya', value: 12 },
        { name: 'Amit', value: 6 },
        { name: 'Sneha', value: 10 },
        { name: 'Ravi', value: 7 },
      ]
    }
  ];
  // Pie Chart Config
  pieView: [number, number] = [500, 400];

  pieColorScheme: Color = {
    name: 'customScheme',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#5AA454', '#A10A28', '#C7B42C', '#AAAAAA', '#7aa3e5', '#ff7f0e'],
  };

  showPieLegend = true;
  showPieLabels = true;
  isDoughnut = false;
  pieGradient = false;

  // ✅ Use enum instead of string
  legendPosition: LegendPosition = LegendPosition.Below;

  departmentProjects = [
    { name: 'IT', value: 15 },
    { name: 'Finance', value: 10 },
    { name: 'HR', value: 8 },
    { name: 'Operations', value: 12 },
    { name: 'Marketing', value: 5 },
  ];



}


