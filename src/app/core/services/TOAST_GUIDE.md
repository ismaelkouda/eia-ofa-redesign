# Guide d'utilisation du système de toasts

## Problème résolu
Les toasts en double étaient causés par :
1. L'intercepteur HTTP qui affichait des toasts pour toutes les erreurs
2. Les composants qui géraient aussi leurs propres toasts
3. Les modals qui dupliquaient les notifications

## Solution implémentée

### 1. ToastManagerService
Service centralisé qui évite les doublons avec un système de debounce et de contexte.

```typescript
// Utilisation basique
this.toastManager.showToast({
  message: 'Opération réussie',
  type: 'success',
  context: 'operation-context'
});

// Types disponibles
type: 'success' | 'error' | 'warning'
```

### 2. Intercepteur HTTP modifié
- Ne gère que les erreurs globales (500, 502, 503)
- Ignore les erreurs déjà gérées par les composants
- Utilise des headers pour contrôler l'affichage

### 3. HttpHeadersService
Service utilitaire pour ajouter des headers aux requêtes.

```typescript
// Pour les modals
const headers = HttpHeadersService.modalRequest();

// Pour les composants
const headers = HttpHeadersService.componentRequest('my-context');

// Pour ignorer complètement les toasts
const headers = HttpHeadersService.skipToast();
```

## Bonnes pratiques

### ✅ À faire
- Utiliser `ToastManagerService` dans les composants
- Spécifier un contexte unique pour chaque type d'opération
- Utiliser les headers appropriés dans les repositories
- Gérer les erreurs au niveau du composant, pas de l'intercepteur

### ❌ À éviter
- Utiliser directement `NotificationService` dans les composants
- Laisser l'intercepteur gérer toutes les erreurs
- Oublier de spécifier un contexte unique
- Dupliquer la gestion des toasts

## Exemples d'utilisation

### Dans un composant
```typescript
constructor(
  private toastManager: ToastManagerService
) {}

onSave() {
  this.service.save(data).subscribe({
    next: (result) => {
      this.toastManager.showToast({
        message: 'Données sauvegardées avec succès',
        type: 'success',
        context: 'data-save'
      });
    },
    error: (error) => {
      this.toastManager.showToast({
        message: 'Erreur lors de la sauvegarde',
        type: 'error',
        context: 'data-save'
      });
    }
  });
}
```

### Dans un repository
```typescript
saveData(data: any): Observable<any> {
  const url = `${this.baseUrl}/save`;
  const headers = HttpHeadersService.componentRequest('data-save');
  return this.http.post(url, data, { headers });
}
```

### Dans un modal
```typescript
onSubmit() {
  this.service.submit(payload).subscribe({
    next: (result) => {
      this.toastManager.showToast({
        message: 'Soumission réussie',
        type: 'success',
        context: 'modal-submit'
      });
    }
  });
}
```

## Configuration

Le système utilise un debounce de 1 seconde pour éviter les doublons rapides. 
Les toasts sont considérés comme dupliqués s'ils ont :
- Le même message
- Le même contexte
- Moins de 1 seconde d'écart
