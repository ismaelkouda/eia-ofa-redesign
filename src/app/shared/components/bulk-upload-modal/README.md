# Composant BulkUploadModal

## Description
Le composant `BulkUploadModal` est un composant réutilisable Angular qui fournit une interface standardisée pour l'import en masse de fichiers (Excel, CSV) dans l'application.

## Utilisation

### Import du composant
```typescript
import { BulkUploadModalComponent, BulkUploadConfig } from '@shared/components/bulk-upload-modal';
```

### Ajout aux imports du composant
```typescript
@Component({
  // ...
  imports: [
    // ... autres imports
    BulkUploadModalComponent,
  ],
})
```

### Configuration du modal
```typescript
bulkUploadConfig: BulkUploadConfig = {
  title: 'Ajouter agents en masse',
  fileTypes: ['.xlsx', '.xls', '.csv'],
  templateUrl: '/assets/templates/agents-template.xlsx',
  instructions: 'Assurez-vous que votre fichier respecte le format du modèle téléchargé...',
  acceptExtensions: '.xlsx,.xls,.csv'
};
```

### Utilisation dans le template
```html
<app-bulk-upload-modal
  [(visible)]="showBulkAddModal"
  [config]="bulkUploadConfig"
  (fileSelected)="onFileSelected($event)"
  (upload)="onUpload($event)"
></app-bulk-upload-modal>
```

## Interface BulkUploadConfig

| Propriété | Type | Requis | Description |
|-----------|------|--------|-------------|
| `title` | string | ✅ | Titre du modal |
| `fileTypes` | string[] | ✅ | Types de fichiers acceptés |
| `templateUrl` | string | ❌ | URL du modèle à télécharger |
| `instructions` | string | ❌ | Instructions personnalisées |
| `acceptExtensions` | string | ❌ | Extensions acceptées pour l'input file |

## Événements

| Événement | Type | Description |
|-----------|------|-------------|
| `visibleChange` | boolean | Émission de la visibilité du modal |
| `fileSelected` | File | Fichier sélectionné par l'utilisateur |
| `upload` | File | Déclenché lors du clic sur le bouton Importer |

## Exemples d'utilisation

### 1. Import d'agents
```typescript
bulkUploadConfig: BulkUploadConfig = {
  title: 'Ajouter agents en masse',
  fileTypes: ['.xlsx', '.xls', '.csv'],
  templateUrl: '/assets/templates/agents-template.xlsx',
  instructions: 'Assurez-vous que votre fichier respecte le format du modèle téléchargé. <strong>Les colonnes doivent être dans l\'ordre exact</strong> et contenir toutes les informations requises.',
  acceptExtensions: '.xlsx,.xls,.csv'
};
```

### 2. Import de compétences
```typescript
bulkUploadConfig: BulkUploadConfig = {
  title: 'Ajouter compétences en masse',
  fileTypes: ['.xlsx', '.xls', '.csv'],
  templateUrl: '/assets/templates/competences-template.xlsx',
  instructions: 'Assurez-vous que votre fichier respecte le format du modèle téléchargé. <strong>Les colonnes doivent être dans l\'ordre exact</strong> et contenir toutes les informations requises pour les compétences.',
  acceptExtensions: '.xlsx,.xls,.csv'
};
```

### 3. Import simple sans modèle
```typescript
bulkUploadConfig: BulkUploadConfig = {
  title: 'Importer données',
  fileTypes: ['.xlsx', '.csv'],
  instructions: 'Sélectionnez un fichier Excel ou CSV à importer.'
};
```

## Méthodes à implémenter

### onFileSelected(file: File)
```typescript
onFileSelected(file: File): void {
  console.log('Fichier sélectionné:', file.name);
  // Logique personnalisée si nécessaire
}
```

### onUpload(file: File)
```typescript
async onUpload(file: File): Promise<void> {
  try {
    // Logique d'upload personnalisée
    await this.uploadService.uploadFile(file);
    this.closeModal();
  } catch (error) {
    console.error('Erreur lors de l\'upload:', error);
  }
}
```

## Avantages

1. **Réutilisabilité** : Un seul composant pour tous les imports en masse
2. **Cohérence** : Interface utilisateur uniforme dans toute l'application
3. **Maintenabilité** : Modifications centralisées dans un seul composant
4. **Flexibilité** : Configuration personnalisable selon les besoins
5. **Accessibilité** : Respect des standards d'accessibilité
6. **Responsive** : Adaptation automatique aux différentes tailles d'écran

## Personnalisation

Le composant utilise Bootstrap et PrimeNG pour le style. Vous pouvez personnaliser l'apparence en modifiant le fichier SCSS du composant ou en utilisant des classes CSS personnalisées.
