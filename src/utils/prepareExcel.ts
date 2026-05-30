import { ensureInputWorkbook, ensureOutputWorkbook } from './excelUtils';

/**
 * Script de preparacion de datos.
 *
 * Se ejecuta antes de la suite con npm pretest. Crea los libros Excel si no
 * existen, pero no borra resultados previos para conservar evidencia.
 */
ensureInputWorkbook();
ensureOutputWorkbook();

console.log('Archivos Excel listos en la carpeta data/.');
