// Usage: node scripts/generateAdminHash.js "yourPasswordHere"
// Yeh script aapka password hash karke print karega.
// Us hash ko .env me ADMIN_PASSWORD_HASH me daal dena.

const bcrypt = require('bcryptjs');

const password = process.argv[2];

if (!password) {
  console.log('❌ Password de kar chalao: node scripts/generateAdminHash.js "yourPassword"');
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 10);

console.log('\n✅ Yeh hash apne .env file me ADMIN_PASSWORD_HASH= ke aage paste karo:\n');
console.log(hash);
console.log('');
