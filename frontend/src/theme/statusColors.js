// Uma cor por status do TCC (chave = valor do status na API).
// Todas têm bom contraste com texto branco.
// No dashboard, por_status vem com o nome ("Aprovado"); use STATUS_OPTIONS
// de constants/tcc.js para achar o valor e então a cor.
export const STATUS_COLORS = {
  0: '#786859', // Em Elaboração: taupe
  1: '#3F6274', // Enviado: azul-petróleo
  2: '#556B2F', // Aprovado: oliva
  3: '#A13A2B', // Reprovado: tijolo
}
