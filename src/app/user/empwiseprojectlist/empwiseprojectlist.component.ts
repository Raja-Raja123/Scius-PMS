import { Component, OnInit, ViewChild } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { UserserviceService } from '../userservice.service';
import { DateAdapter } from '@angular/material/core';
import { Workbook } from 'exceljs';

@Component({
  selector: 'app-empwiseprojectlist',
  templateUrl: './empwiseprojectlist.component.html',
  styleUrls: ['./empwiseprojectlist.component.css']
})
export class EmpwiseprojectlistComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  projects: any[] = [];
  paginatedProjects: any[] = [];
  departments: any;
  pageSize = 10;
  pageIndex = 0;
  length = 0;
  subdepts: any;
  filteredProjects: any;
  selectedDepartment: string = '';
  selectedSubDepartment: string = '';
  constructor(
    private dataService: UserserviceService,
    private dateAdapter: DateAdapter<Date>
  ) {
    this.dateAdapter.setLocale('en-GB');
  }

  ngOnInit(): void {
    this.fetchALL();
    this.fetchdepartment();
  }
  fetchdepartment() {
    this.dataService.fetchDepartmentmaster().subscribe((noticeres) => {
      this.departments = noticeres[0];

    });
    this.fetchALL();
  }

  onDepartmentChange() {

    this.selectedSubDepartment = '';

    // if (this.selectedDepartment) {
      this.dataService
        .fetchsubdeptbydept(this.selectedDepartment)
        .subscribe((res) => {
          this.subdepts = res[0] || [];
        });
      this.fetchALL();
    // } else {
    //   this.subdepts = [];
    // }

  }
  onSubDepartmentChange(): void {
    this.fetchALL();
  }
  fetchALL(): void {

    this.dataService.fetchallempprojects(this.selectedDepartment, this.selectedSubDepartment).subscribe((res) => {
      if (res && res.length > 0) {
        this.projects = res[0] || [];
      } else {
        this.projects = [];
      }
      this.filteredProjects = [...this.projects];
      this.length = this.filteredProjects.length;
      // this.length = this.projects.length;
      this.updatePaginatedData();
    });
  }
  // filterData(): void {
  //   this.filteredProjects = this.projects.filter((item) => {
  //     const matchDept =
  //       !this.selectedDepartment ||
  //       item.department_id == this.selectedDepartment;
  //     const matchSubDept =
  //       !this.selectedSubDepartment ||
  //       item.sub_department_id == this.selectedSubDepartment;
  //     return matchDept && matchSubDept;
  //   });

  //   this.length = this.filteredProjects.length;
  //   this.pageIndex = 0;
  //   this.updatePaginatedData();
  // }

  /** Called whenever the user clicks next/previous on paginator */
  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePaginatedData();
  }

  /** Slice the data manually based on current page */
  updatePaginatedData(): void {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedProjects = this.projects.slice(startIndex, endIndex);
  }

  /** Utility: Show comma-separated project names */
  getProjectNames(projects: any[]): string {
    if (!projects || projects.length === 0) {
      return 'No Projects';
    }
    return projects.map((p) => p.project_name).join(', ');
  }
  downloadExcel(): void {
  if (!this.projects || this.projects.length === 0) {
    alert('No data available to download!');
    return;
  }

  const workbook = new Workbook();
  const worksheet = workbook.addWorksheet('All Project Contribution');

  // ✅ Title Row
  const title = 'ALL PROJECT CONTRIBUTION';
  const titleRow = worksheet.addRow([title]);
  worksheet.mergeCells('A1:D1');
  titleRow.height = 25;
  titleRow.getCell(1).font = { size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
  titleRow.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
  titleRow.getCell(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: '305496' }, // dark blue
  };

  // Empty spacer row
  worksheet.addRow([]);

  // ✅ Header Row
  const header = ['S.No.', 'Employee Name', 'Assigned Projects', 'Total Projects'];
  const headerRow = worksheet.addRow(header);

  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '4472C4' }, // blue background
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' },
    };
  });

  // ✅ Data Rows
  this.projects.forEach((item, index) => {
    const assignedProjects = this.getProjectNames(item.projects);
    const totalProjects = item.assigned_project_count || 0;

    const excelRow = worksheet.addRow([
      index + 1,
      item.employee_name,
      assignedProjects,
      totalProjects,
    ]);

    // Apply red background if totalProjects == 0
    if (totalProjects === 0) {
      excelRow.eachCell((cell) => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF9999' }, // light red
        };
      });
    }

    // Add border
    excelRow.eachCell((cell) => {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });
  });

  // ✅ Auto column width
  worksheet.columns.forEach((column) => {
    let maxLength = 0;
    column.eachCell({ includeEmpty: true }, (cell) => {
      const value = cell.value ? cell.value.toString() : '';
      maxLength = Math.max(maxLength, value.length);
    });
    column.width = maxLength < 15 ? 15 : maxLength + 2;
  });

  // ✅ Download Excel File
  const fileName = 'All_Project_Contribution.xlsx';
  workbook.xlsx.writeBuffer().then((buffer) => {
    const blob = new Blob([buffer], {
      type:
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
  });
}

}
