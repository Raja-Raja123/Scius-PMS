import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AdminApiService } from './admin-api.service';
import { Url } from 'src/app/url/url';
@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent {
  sideBarOpen = true;
  openSidebar: boolean = false;
  organization:any;
  orgdata:any;
  logo:any;
  imgUrl = Url.imgUrl;
  role:any;
    greeting: string = '';
      code:any;
  constructor(private router: Router,private dataService: AdminApiService,) { }

  ngOnInit() {
    this .role =localStorage.getItem('role');
     this.setGreeting();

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
 

  // sideBarToggler() {
  //   this.sideBarOpen = !this.sideBarOpen;
  // }
  showSubmenu(itemEl: HTMLElement) {
    itemEl.classList.toggle("showMenu");
  }
  removeValue() {
    //alert('hiii');
    if (confirm("Are you sure to Logout?")) {
      
      localStorage.clear();
      this.router.navigate(['/Login']);
    }
    else
    {
      
    }


    
  }

}
