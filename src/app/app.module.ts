import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { LeafletModule } from '@asymmetrik/ngx-leaflet';
import { LeafletMarkerClusterModule } from '@asymmetrik/ngx-leaflet-markercluster';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule } from '@angular/common/http';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import {
  NgxUiLoaderModule,
  NgxUiLoaderConfig,
  SPINNER,
  POSITION,
  PB_DIRECTION,
  NgxUiLoaderRouterModule,
  NgxUiLoaderHttpModule,
} from 'ngx-ui-loader';

import { AdminModule } from './admin/admin.module';
import { OrganizationComponent } from './organization/organization.component';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { UserAuthInterceptor } from './user-auth.interceptor';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { ClientModule } from './client/client.module';
import { ClientInterceptor } from './client/client-interceptor';
import { InvoicePreviewComponent } from './user/invoice-preview/invoice-preview.component';
// import { NoteSheetComponent } from './note-sheet/note-sheet.component';

const ngxUiLoaderConfig: NgxUiLoaderConfig = {
  bgsColor: '#03512b', // Background spinner color
  bgsOpacity: 0.5, // Opacity of the background spinner
  bgsPosition: 'center-center', // Position of the background spinner
  bgsSize: 60, // Size of the background spinner
  bgsType: 'ball-spin-clockwise', // Type of the background spinner
  blur: 5, // Blur effect
  delay: 0, // Delay before showing the loader
  fastFadeOut: true, // Fast fade out effect
  fgsColor: '#03512b', // Foreground spinner color
  fgsPosition: 'center-center', // Position of the foreground spinner
  fgsSize: 60, // Size of the foreground spinner
  fgsType: 'ball-spin-clockwise', // Type of the foreground spinner
  gap: 24, // Gap between spinners
  logoPosition: 'center-center', // Position of the logo
  logoSize: 120, // Size of the logo
  logoUrl: '', // URL of the logo
  masterLoaderId: 'master', // Master loader ID
  overlayBorderRadius: '0', // Border radius of the overlay
  overlayColor: 'rgba(0, 0, 0, 0.8)', // Dark overlay color (black with 80% opacity)
  pbColor: '#03512b', // Progress bar color
  pbDirection: 'ltr', // Progress bar direction
  pbThickness: 3, // Progress bar thickness
  hasProgressBar: true, // Show progress bar
  text: '', // Text to display
  textColor: '#FFFFFF', // Text color
  textPosition: 'center-center', // Position of the text
  maxTime: -1, // Maximum time to show the loader
  minTime: 300, // Minimum time to show the loader
};
@NgModule({
  declarations: [AppComponent, OrganizationComponent, InvoicePreviewComponent],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    HttpClientModule,
    MatFormFieldModule,
    NgxUiLoaderModule.forRoot(ngxUiLoaderConfig),
    NgxUiLoaderRouterModule,
    NgxUiLoaderHttpModule,
    LeafletModule.forRoot(),
    LeafletMarkerClusterModule,
    ReactiveFormsModule,
    FormsModule,
    MatSelectModule,
    MatDatepickerModule,
    AdminModule,
    MatInputModule,
    CarouselModule,
    MatCheckboxModule,
    MatIconModule,
    ClientModule
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: UserAuthInterceptor,
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ClientInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent],
})
export class AppModule { }
