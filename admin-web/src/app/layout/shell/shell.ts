import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from '../sidebar/sidebar';
import { Header } from '../header/header';
import { Toast } from '../../shared/components/toast/toast';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Sidebar, Header, Toast],
  templateUrl: './shell.html',
  styleUrl: './shell.scss'
})
export class Shell {}
