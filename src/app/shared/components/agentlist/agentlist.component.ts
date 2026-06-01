import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-agentlist',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './agentlist.component.html',
  styleUrl: './agentlist.component.css'
})
export class AgentlistComponent {
@Input() userList:any;
}
