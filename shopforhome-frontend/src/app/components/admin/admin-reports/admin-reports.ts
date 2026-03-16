import { Component } from '@angular/core';
import { ReportService } from '../../../services/report';

@Component({
  selector: 'app-admin-reports',
  standalone: false,
  templateUrl: './admin-reports.html'
})
export class AdminReportsComponent {
  form = { fromDate: '', toDate: '' };
  report: any = null;

  constructor(private reportService: ReportService) {}

  generate() {
    this.reportService.getSalesReport(this.form).subscribe(r => this.report = r);
  }
}