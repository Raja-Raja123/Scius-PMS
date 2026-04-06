import { Component } from '@angular/core';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { NestedTreeControl } from '@angular/cdk/tree';
import { MatTreeNestedDataSource } from '@angular/material/tree';
import Swal from 'sweetalert2';
import { UserserviceService } from '../userservice.service';

interface EmployeeNode {
  id: number;
  name: string;
  reporting_id?: number;
  reporting_manager_name?: string;
  designation?: string;
  level?: string;
  children?: EmployeeNode[];
}

@Component({
  selector: 'app-hierarchy-routing',
  templateUrl: './hierarchy-routing.component.html',
  styleUrls: ['./hierarchy-routing.component.css']
})
export class HierarchyRoutingComponent {
  treeControl = new NestedTreeControl<EmployeeNode>(node => node.children);
  dataSource = new MatTreeNestedDataSource<EmployeeNode>();
  employees: EmployeeNode[] = [];

  reportinghierarchy: any;

  constructor(private dataService: UserserviceService) { }

  ngOnInit() {
    this.fetchEmployees();
    this.fetchhierarchy();
    // const structuredData = this.buildTree(this.reportinghierarchy);
    // this.dataSource.data = structuredData;
  }

  fetchEmployees() {
    this.dataService.fetchEmployeedata().subscribe({
      next: (res: any) => {
        this.employees = res[0].map((e: any) => ({
          id: e.id,
          name: e.name,
          reporting_id: e.reporting_id,
          reporting_manager_name: e.reporting_manager_name,
          level: e.level || 'white'
        }));
        // console.log( this.employees);
      },
      error: () => {
        Swal.fire('Error', 'Failed to load employee list', 'error');
      }
    });
  }
  fetchhierarchy() {
    this.dataService.fetchhierarchy().subscribe((res) => {
      const rawData = res[0][0];
      const structuredData = this.buildTree(rawData);

      
      this.dataSource.data = [...structuredData];
      this.treeControl.dataNodes = this.dataSource.data;

      
      // this.treeControl.expandAll();
    });
  }


  // buildTree(data: any): any[] {

  //  const hierarchy = Array.isArray(data) ? data[0][0] : data;

  //   const levels = Object.keys(hierarchy).sort((a, b) => Number(a) - Number(b));

  //   const levelMap = new Map<string, any[]>();
  //   levels.forEach(level => {
  //     levelMap.set(level, hierarchy[level]);
  //   });

  //   const buildChildren = (parent: any, currentLevel: number): any[] => {
  //     const nextLevel = (currentLevel + 1).toString();
  //     const nextLevelData = levelMap.get(nextLevel);
  //     if (!nextLevelData) return [];

  //     return nextLevelData
  //       .filter(child => child.reporting_id === parent.id)
  //       .map(child => ({
  //         ...child,
  //         children: buildChildren(child, currentLevel + 1)
  //       }));
  //   };

  //   const rootLevel = levels[0];
  //   const rootNodes = levelMap.get(rootLevel) || [];

  //   return rootNodes.map(root => ({
  //     ...root,
  //     children: buildChildren(root, Number(rootLevel))
  //   }));
  // }

  buildTree(data: any): any[] {
    const levels = Object.keys(data).map(k => +k).sort((a, b) => a - b);
    const nodeMap = new Map<number, any>();

    // Flatten and store all levels
    levels.forEach(level => {
      data[level].forEach((item: any) => {
        nodeMap.set(item.id, { ...item, children: [] });
      });
    });

    const roots: any[] = [];
    nodeMap.forEach(node => {
      if (node.reporting_id && nodeMap.has(node.reporting_id)) {
        nodeMap.get(node.reporting_id).children.push(node);
      } else {
        roots.push(node);
      }
    });

    return roots;
  }

  hasChild = (_: number, node: EmployeeNode) => !!node.children && node.children.length > 0;
  // buildTree(employees: any[]) {
  //   const map = new Map();
  //   employees.forEach(emp => map.set(emp.id, { ...emp, children: [] }));

  //   const roots: any[] = [];
  //   map.forEach(emp => {
  //     if (emp.reporting_to) {
  //       const manager = [...map.values()].find(e => e.name === emp.reporting_to);
  //       if (manager) manager.children.push(emp);
  //       else roots.push(emp);
  //     } else {
  //       roots.push(emp);
  //     }
  //   });
  //   return roots;
  // }


  onDrop(event: CdkDragDrop<any>, droppedOnEmp: EmployeeNode) {

    const draggedEmp = event.item.data;
    const droppedEmp = droppedOnEmp;


    if (draggedEmp.id === droppedEmp.id) {

      Swal.fire({
        icon: 'error',
        title: 'An employee cannot report to themselves',
        toast: true,
        position: 'top-end',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      });
      return;
    }

    const payload = {
      employee_id: draggedEmp.id,
      reporting_id: droppedEmp.id
    };
    this.dataService.updateReportingManager(payload.employee_id, payload.reporting_id).subscribe((data) => {
      const status = data[0].status;
      const msg = data[0].message;
      if (status === 1) {
        Swal.fire({
          icon: 'success',
          title: msg,
          toast: true,
          position: 'top-end',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        });
        this.fetchhierarchy();
        this.fetchEmployees();
        this.treeControl.dataNodes = [];
        this.dataSource.data = [];
      } else {
        Swal.fire({
          icon: 'error',
          title: msg,
          toast: true,
          position: 'top-end',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        });
      }
    });
  }

  getColor(emp): string {
    if (emp.level === 2 && !emp.has_reportee) {
      return '#51bbe5ff';
    }


    switch (emp.level) {
      case 1:
        return '#f096a4ff';
      case 2:
        return '#51bbe5ff';
      case 3:
        return '#72e672ff';
      case 4:
        return '#e8a149ff';
      default:
        return '#eef4f590';;
    }
  }
  getNodeColor(node: any): string {
    const hasChildren = Array.isArray(node.children) && node.children.length > 0;

    if (node.level === 2 && !hasChildren) {
      return '#87ceeb';
    }

    if (!hasChildren) {
      return '#ffffff';
    }


    switch (node.level) {
      case 1:
        return '#eb8090ff';
      case 2:
        return '#5dbadeff';
      case 3:
        return '#7ce47cff';
      case 4:
        return '#efb063ff';
      default:
        return '#f9f9f9ff';
    }
  }


  getConnectedLists(currentId: number): string[] {
    return this.employees
      .filter(e => e.id !== currentId)
      .map(e => 'dropList-' + e.id);
  }
}
