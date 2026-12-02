/**
 * Public CV mirror for samuraijon.com
 * -----------------------------------
 * Keeps a public copy of your master CV Google Doc, without your phone number,
 * email address and referees. Your master Doc stays private.
 *
 * Set up once (about 3 minutes):
 *  1. Go to https://script.google.com → New project. Paste this whole file in.
 *  2. Run `syncCv` once (Run ▶). Allow the permissions it asks for.
 *     It creates "Jonathan Wei – CV (public)" in your Drive, shares it as
 *     "Anyone with the link can view", and prints its ID in the log.
 *  3. Run `installTrigger` once. From then on it re-syncs every hour.
 *  4. Put the printed ID into the site editor: Settings → "Public CV Google Doc ID".
 */
const MASTER_ID = '18tUQsrv1oD9JLhucvx2R2jwwMY5gTvKrCejQbr5ylsM';
const MIRROR_NAME = 'Jonathan Wei – CV (public)';

function syncCv() {
  const props = PropertiesService.getScriptProperties();
  let mirrorId = props.getProperty('MIRROR_ID');
  if (!mirrorId) {
    const doc = DocumentApp.create(MIRROR_NAME);
    mirrorId = doc.getId();
    props.setProperty('MIRROR_ID', mirrorId);
    DriveApp.getFileById(mirrorId).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  }
  const src = DocumentApp.openById(MASTER_ID).getBody();
  const doc = DocumentApp.openById(mirrorId);
  const dst = doc.getBody();
  dst.clear();
  let skipping = false;
  for (let i = 0; i < src.getNumChildren(); i++) {
    const el = src.getChild(i).copy();
    const text = (el.asText ? el.asText().getText() : '').trim();
    // Drop the referees section (heading and everything after it)
    if (/^\s*\d*\.?\s*REFEREES/i.test(text)) skipping = true;
    if (skipping) continue;
    // Drop contact lines: phone, personal email
    if (/Email:|Phone:|\+31\s?6|@gmail\.com/i.test(text)) {
      // keep the portfolio / LinkedIn / ORCID / Scholar links, drop the rest of that line
      if (el.getType() === DocumentApp.ElementType.PARAGRAPH && /ORCID|Linkedin|Scholar/i.test(text) && !/Phone:|Email:/i.test(text)) { dst.appendParagraph(el.asParagraph()); }
      continue;
    }
    switch (el.getType()) {
      case DocumentApp.ElementType.PARAGRAPH: dst.appendParagraph(el.asParagraph()); break;
      case DocumentApp.ElementType.LIST_ITEM: dst.appendListItem(el.asListItem()); break;
      case DocumentApp.ElementType.TABLE: dst.appendTable(el.asTable()); break;
      case DocumentApp.ElementType.HORIZONTAL_RULE: dst.appendHorizontalRule(); break;
      case DocumentApp.ElementType.PAGE_BREAK: dst.appendPageBreak(el.asPageBreak()); break;
    }
  }
  // Remove the empty first paragraph left by clear()
  if (dst.getNumChildren() > 1 && dst.getChild(0).asText().getText() === '') dst.getChild(0).removeFromParent();
  doc.saveAndClose();
  Logger.log('Public CV: https://docs.google.com/document/d/' + mirrorId + '/edit  (ID: ' + mirrorId + ')');
}

function installTrigger() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('syncCv').timeBased().everyHours(1).create();
}
