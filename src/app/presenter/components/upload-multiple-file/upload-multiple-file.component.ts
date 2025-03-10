import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FileUploadModule } from 'primeng/fileupload';

@Component({
  selector: 'app-upload-multiple-file',
  standalone: true,
  imports: [
    CommonModule,
    FileUploadModule
  ],
  templateUrl: './upload-multiple-file.component.html',
  styleUrl: './upload-multiple-file.component.scss'
})
export class UploadMultipleFileComponent {
  uploadedFiles: any[] = [];
  @Output() onUploadFile = new EventEmitter<File[]>();
    
  constructor() { }

  handleFileSelect(event: any) {
    this.uploadedFiles.push(...event.files);
    this.onUploadFile.emit(this.uploadedFiles);
  }

  handleRemove(event: any) {
    const removedFile = event.file;
    const index = this.uploadedFiles.findIndex(
      (file) => file.name === removedFile.name && file.size === removedFile.size
    );

    if (index !== -1) {
      this.uploadedFiles.splice(index, 1);
      this.onUploadFile.emit(this.uploadedFiles);
    }
  }
}
