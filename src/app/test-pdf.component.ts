import { Component } from '@angular/core';
import { ObjectivesPdfExportService } from './shared/services/objectives-pdf-export.service';

@Component({
  selector: 'app-test-pdf',
  standalone: true,
  template: `
    <div style="padding: 20px;">
      <h2>Test PDF Generation</h2>
      <button (click)="testSimplePdf()" style="margin: 10px; padding: 10px; background: #0FA04F; color: white; border: none; border-radius: 4px;">
        Test Simple PDF
      </button>
      <button (click)="testApiStructurePdf()" style="margin: 10px; padding: 10px; background: #2D6CDF; color: white; border: none; border-radius: 4px;">
        Test API Structure PDF
      </button>
      <button (click)="testExactApiPdf()" style="margin: 10px; padding: 10px; background: #FF6B35; color: white; border: none; border-radius: 4px;">
        Test Exact API PDF
      </button>
      <button (click)="testForcedPdf()" style="margin: 10px; padding: 10px; background: #9C27B0; color: white; border: none; border-radius: 4px;">
        Test Forced PDF
      </button>
      <button (click)="testRealisticPdf()" style="margin: 10px; padding: 10px; background: #FF5722; color: white; border: none; border-radius: 4px;">
        Test Realistic PDF
      </button>
      <button (click)="testProblemSimulation()" style="margin: 10px; padding: 10px; background: #F44336; color: white; border: none; border-radius: 4px;">
        Test Problem Simulation
      </button>
      <button (click)="testSolution()" style="margin: 10px; padding: 10px; background: #4CAF50; color: white; border: none; border-radius: 4px;">
        Test Solution
      </button>
      <button (click)="testRealCase()" style="margin: 10px; padding: 10px; background: #FF9800; color: white; border: none; border-radius: 4px;">
        Test Real Case
      </button>
      <div *ngIf="loading" style="margin: 10px; color: #666;">
        Génération en cours...
      </div>
      <div *ngIf="error" style="margin: 10px; color: red;">
        Erreur: {{ error }}
      </div>
    </div>
  `
})
export class TestPdfComponent {
  loading = false;
  error: string | null = null;

  constructor(private pdfService: ObjectivesPdfExportService) {}

  async testSimplePdf() {
    this.loading = true;
    this.error = null;
    
    try {
      await this.pdfService.generateSimpleTestPdf();
      console.log('✅ Simple PDF test completed');
    } catch (error) {
      this.error = 'Erreur lors de la génération du PDF simple: ' + error;
      console.error('❌ Simple PDF test failed:', error);
    } finally {
      this.loading = false;
    }
  }

  async testApiStructurePdf() {
    this.loading = true;
    this.error = null;
    
    try {
      await this.pdfService.generateTestPdfWithNewApiStructure();
      console.log('✅ API Structure PDF test completed');
    } catch (error) {
      this.error = 'Erreur lors de la génération du PDF API: ' + error;
      console.error('❌ API Structure PDF test failed:', error);
    } finally {
      this.loading = false;
    }
  }

  async testExactApiPdf() {
    this.loading = true;
    this.error = null;
    
    try {
      await this.pdfService.generateExactApiTestPdf();
      console.log('✅ Exact API PDF test completed');
    } catch (error) {
      this.error = 'Erreur lors de la génération du PDF Exact API: ' + error;
      console.error('❌ Exact API PDF test failed:', error);
    } finally {
      this.loading = false;
    }
  }

  async testForcedPdf() {
    this.loading = true;
    this.error = null;
    
    try {
      await this.pdfService.generateForcedTestPdf();
      console.log('✅ Forced PDF test completed');
    } catch (error) {
      this.error = 'Erreur lors de la génération du PDF Forced: ' + error;
      console.error('❌ Forced PDF test failed:', error);
    } finally {
      this.loading = false;
    }
  }

  async testRealisticPdf() {
    this.loading = true;
    this.error = null;
    
    try {
      await this.pdfService.generateRealisticTestPdf();
      console.log('✅ Realistic PDF test completed');
    } catch (error) {
      this.error = 'Erreur lors de la génération du PDF Realistic: ' + error;
      console.error('❌ Realistic PDF test failed:', error);
    } finally {
      this.loading = false;
    }
  }

  async testProblemSimulation() {
    this.loading = true;
    this.error = null;
    
    try {
      await this.pdfService.generateProblemSimulationPdf();
      console.log('✅ Problem simulation test completed');
    } catch (error) {
      this.error = 'Erreur lors de la génération du PDF Problem Simulation: ' + error;
      console.error('❌ Problem simulation test failed:', error);
    } finally {
      this.loading = false;
    }
  }

  async testSolution() {
    this.loading = true;
    this.error = null;
    
    try {
      await this.pdfService.generateSolutionTestPdf();
      console.log('✅ Solution test completed');
    } catch (error) {
      this.error = 'Erreur lors de la génération du PDF Solution: ' + error;
      console.error('❌ Solution test failed:', error);
    } finally {
      this.loading = false;
    }
  }

  async testRealCase() {
    this.loading = true;
    this.error = null;
    
    try {
      await this.pdfService.generateRealCaseTestPdf();
      console.log('✅ Real case test completed');
    } catch (error) {
      this.error = 'Erreur lors de la génération du PDF Real Case: ' + error;
      console.error('❌ Real case test failed:', error);
    } finally {
      this.loading = false;
    }
  }
}
