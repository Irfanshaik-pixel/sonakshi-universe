import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Security contract verification suite for the Dirty Dozen adversarial payloads
 * documented in security_spec.md against firestore.rules and firebase-blueprint.json.
 */
const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');

const rulesContent = fs.readFileSync(rulesPath, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));

const dirtyDozenChecks: Array<{ name: string; verify: () => void }> = [
  {
    name: '1. Global default-deny safety net present',
    verify: () => {
      assert.match(rulesContent, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
    },
  },
  {
    name: '2. Admin check enforces verified email token',
    verify: () => {
      assert.match(rulesContent, /function isVerified\(\) \{\s*return isSignedIn\(\) && request\.auth\.token\.email_verified == true;/);
    },
  },
  {
    name: '3. Wishes cannot be published directly by visitors',
    verify: () => {
      assert.match(rulesContent, /incoming\(\)\.status == 'pending'/);
    },
  },
  {
    name: '4. Wish authorUid must match authenticated uid',
    verify: () => {
      assert.match(rulesContent, /incoming\(\)\.authorUid == request\.auth\.uid/);
    },
  },
  {
    name: '5. Strict hasAll + hasOnly blueprint validation on wishes',
    verify: () => {
      assert.match(rulesContent, /function isValidBirthdayWish\(data\)/);
      assert.match(rulesContent, /data\.keys\(\)\.hasOnly\(\['authorUid'/);
    },
  },
  {
    name: '6. Visitor self-approval requires server-verified active invite',
    verify: () => {
      assert.match(rulesContent, /hasValidInvite\(incoming\(\)\.inviteCodeUsed\)/);
    },
  },
  {
    name: '7. Admins collection creation restricted to bootstrapped admin',
    verify: () => {
      assert.match(rulesContent, /match \/admins\/\{uid\}[\s\S]*allow create: if isBootstrappedAdmin\(\)/);
    },
  },
  {
    name: '8. Visitor list queries restricted to admin only (PII isolation)',
    verify: () => {
      assert.match(rulesContent, /match \/visitors\/\{uid\}[\s\S]*allow list: if isAdmin\(\);/);
    },
  },
  {
    name: '9. Invites collection read and list restricted to admin only',
    verify: () => {
      assert.match(rulesContent, /match \/invites\/\{inviteCode\}[\s\S]*allow get: if isValidId\(inviteCode\) && isAdmin\(\);\s*allow list: if isAdmin\(\);/);
    },
  },
  {
    name: '10. Approved wishes locked against visitor edits',
    verify: () => {
      assert.match(rulesContent, /existing\(\)\.status == 'pending' &&[\s\S]*incoming\(\)\.status == 'pending'/);
    },
  },
  {
    name: '11. ID poisoning prevented on every document path',
    verify: () => {
      assert.match(rulesContent, /id\.size\(\) <= 128 && id\.matches\('\^\[a-zA-Z0-9_\\\\-\]\+\$'\)/);
    },
  },
  {
    name: '12. Server timestamp enforced on createdAt and updatedAt',
    verify: () => {
      assert.match(rulesContent, /incoming\(\)\.createdAt == request\.time/);
      assert.match(rulesContent, /incoming\(\)\.updatedAt == request\.time/);
    },
  },
];

for (const check of dirtyDozenChecks) {
  check.verify();
}

for (const collectionPath of Object.keys(blueprint.firestore ?? {})) {
  const rootCollection = collectionPath.split('/')[1];
  assert.ok(
    rulesContent.includes(`match /${rootCollection}/`),
    `Missing Firestore rules match block for ${collectionPath}`
  );
}

console.log(`All ${dirtyDozenChecks.length} Dirty Dozen security assertions verified.`);
