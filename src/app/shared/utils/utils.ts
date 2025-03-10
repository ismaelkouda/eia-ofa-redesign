import { Router } from '@angular/router';

export function jsonToFormData(json: any): FormData {
    const formData = new FormData();

    const appendFormData = (data: any, parentKey: string | null = null) => {
      if (typeof data === 'object' && data !== null && !(data instanceof File || data instanceof Blob)) {
        Object.keys(data).forEach(key => {
          const newKey = parentKey ? `${parentKey}.${key}` : key;
          appendFormData(data[key], newKey);
        });
      } else {
        if (parentKey) {
          formData.append(parentKey, data);
        }
      }
    };

    appendFormData(json);
    return formData;
}
  
export function updatePathParam(router: Router, newCode: string): void {
  const currentUrl = router.url;
  const updatedUrl = currentUrl.replace(/\/[^\/]+\/edit$/, `/${newCode}/edit`);
  router.navigateByUrl(updatedUrl); 
}

export function onKeyPress(event: any, nbre: number) {
  const input = event.target as HTMLInputElement;
  const charCode = (event.which) ? event.which : event.keyCode;
  if (charCode < 48 || charCode > 57 || input.value.length >= nbre) {
    event.preventDefault();
  }
}
