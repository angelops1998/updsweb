import { Component } from '@angular/core';
import { ShellLayout } from '../shared/layout/shell.layout';

@Component({
  selector: 'app-root',
  imports: [ShellLayout],
  template: `<app-shell></app-shell>`,
})
export class App {}
