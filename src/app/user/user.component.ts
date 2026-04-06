import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UserserviceService } from './userservice.service';
import { Url } from 'src/app/url/url';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.css'],
})
export class UserComponent {
  sideBarOpen = true;
  openSidebar: boolean = false;
  organization: any;
  orgdata: any;
  logo: any;
  imgUrl = Url.imgUrl;
  role: any;
  greeting: string = '';
  code: any;
  empid: any;
  empdetails: any;
  name: any;
  workingHours = 8;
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
  constructor(private router: Router, private dataService: UserserviceService,) { }

  ngOnInit() {
    this.role = localStorage.getItem('role');
    this.empid = localStorage.getItem('empid');
    this.getEmpDetails();
    this.setGreeting();
    // this.dataService.getSigninStatus(this.empid).subscribe((data) => {
    //   this.status = data[0][0].status;
    //   if (this.status == 1) {
    //     this.isSignedIn = true;

    //     const signInTimeString = data[0][0].signIn;
    //     const signInTime = new Date(signInTimeString.replace(' ', 'T'));

    //     const currentTime = new Date();
    //     const workingHours = this.workingHours;
    //     console.log(workingHours);
    //     const elapsedTimeInSeconds = Math.floor(
    //       (currentTime.getTime() - signInTime.getTime()) / 1000
    //     );
    //     const totalAllowedTimeInSeconds = (workingHours) * 60 * 60;
    //     console.log(totalAllowedTimeInSeconds)
    //     this.remainingTimeInSeconds =
    //       totalAllowedTimeInSeconds - elapsedTimeInSeconds;

    //     if (this.remainingTimeInSeconds < 0) {
    //       this.remainingTimeInSeconds = 0;
    //     }

    //     this.startTimer();
    //   }

    // });
  }

  getEmpDetails() {
    this.dataService.getEmpDetails(this.empid).subscribe({
    next: (res) => {
       this.name = res[0].name;
    },
    error: () => {
      Swal.fire('Error', 'Failed to fetch employee details', 'error');
    }
  });
  }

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

  showSubmenu(itemEl: HTMLElement) {
    itemEl.classList.toggle("showMenu");
  }

  formatTime(value: any): string {
    const seconds = Math.floor(value);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${this.padTime1(hours)}:${this.padTime1(minutes)}:${this.padTime1(
      secs
    )}`;
  }

  padTime1(time: number): string {
    return time < 10 ? `0${time}` : `${time}`;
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


  signOut() {
    this.isDisabled1 = true;
    if (this.isSignedIn) {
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
                } else if (this.status == 0) {
                  Swal.fire('warning', this.msg, 'warning');
                }
              },
              (error) => {
                // Handle error
                console.error('Sign Out failed', error);
              }
            );
        });
    }
    //   clearInterval(this.timer);
    //   this.isSignedIn = false;
    //   this.signInTime = null;
    //   this.remainingTimeInSeconds = 0; // Reset remaining time
  }
  removeValue() {
    //alert('hiii');
    if (confirm("Are you sure to Logout?")) {

      localStorage.clear();
      this.router.navigate(['/Login']);
    }
    else {

    }



  }
}
