const COMMIT_HASH_LENGTH = 7;

// To reorder the types, simply change the order of the items
const commitTypes = [
  { type: 'feat', section: 'Features' },
  { type: 'fix', section: 'Bug Fixes' },
  { type: 'perf', section: 'Performance Improvements' },
  { type: 'revert', section: 'Reverts' }
];

// To reorder the notes, simply change the order of the items
const noteTitleMap = {
  'NOTE': 'NOTES',
  'BREAKING CHANGE': 'BREAKING CHANGES',
  'DEPRECATED': 'DEPRECATIONS'
};

const noteTitles = Object.values(noteTitleMap);
const commitGroups = commitTypes.map(t => t.section);
const visibleTypes = Object.fromEntries(commitTypes.map(({ type, section }) => [type, section]));

const parserOpts = {
  headerPattern: /^(\w*)(?:\((.*)\))?!?: (.*)$/,
  headerCorrespondence: ['type', 'scope', 'subject'],
  breakingHeaderPattern: /^(\w*)(?:\((.*)\))?!: (.*)$/,
  noteKeywords: ['BREAKING CHANGE'],
  // Require the uppercase `KEYWORD:` trailer form to avoid matching prose such as
  // "Deprecated exports" or "note that" as separate release notes.
  notesPattern: noteKeywords => new RegExp(`^[\\s*]*(${noteKeywords}):\\s+(.*)`),
  issuePrefixes: ['#', 'gh-', 'CVE-'],
  revertPattern: /^(?:Revert|revert:)\s"?([\s\S]+?)"?\s*This reverts commit (\w{7,40})\b/i,
  revertCorrespondence: ['header', 'hash']
};

function transform(commit) {
  const hasNotes = Array.isArray(commit.notes) && commit.notes.length > 0;
  const section = commit.revert ? visibleTypes.revert : visibleTypes[commit.type];
  const onlyFooter = !section;
  if (onlyFooter && !hasNotes) {
    return;
  }

  return {
    ...commit,
    notes: hasNotes
      ? commit.notes.map(note => ({
          title: noteTitleMap[note.title] ?? note.title,
          text: note.text
        }))
      : [],
    onlyFooter,
    references: commit.references.map(reference => ({
      ...reference,
      isCve: reference.prefix === 'CVE-'
    })),
    // An empty type prevents a section heading for footer-only commits.
    type: onlyFooter ? '' : section,
    shortHash:
      typeof commit.hash === 'string'
        ? commit.hash.substring(0, COMMIT_HASH_LENGTH)
        : commit.shortHash
  };
}

function getRepoUrl(context) {
  return context.repository
    ? `${context.host}/${context.owner}/${context.repository}`
    : context.repoUrl || '';
}

function headerPartial(context) {
  const {
    isPatch,
    linkCompare,
    version,
    title,
    date,
    previousTag,
    currentTag,
    compare = 'compare'
  } = context;
  const versionText = linkCompare
    ? `[${version}](${getRepoUrl(context)}/${compare}/${encodeURIComponent(previousTag || '')}...${encodeURIComponent(currentTag || '')})`
    : version;
  const parts = [versionText, title && `"${title}"`, date && `(${date})`].filter(Boolean);

  return `${'#'.repeat(isPatch ? 2 : 1)} ${parts.join(' ')}`;
}

function commitPartial(context, commit) {
  if (commit.onlyFooter) {
    return '';
  }

  const repoUrl = getRepoUrl(context);
  const commitLink = context.linkReferences
    ? `([${commit.shortHash}](${repoUrl}/${context.commit}/${commit.hash}))`
    : commit.shortHash;
  const refs = commit.references
    ?.map(ref => {
      const id = `${ref.prefix}${ref.issue}`;
      if (!context.linkReferences) {
        return id;
      }
      if (ref.isCve) {
        return `[${id}](https://nvd.nist.gov/vuln/detail/${id})`;
      }
      const refRepo = ref.repository
        ? `${context.host}/${ref.owner || context.owner}/${ref.repository}`
        : repoUrl;
      return `[${id}](${refRepo}/${context.issue}/${ref.issue})`;
    })
    .join(' ');

  return `${commit.scope ? `**${commit.scope}:** ` : ''}${commit.subject || commit.header || ''} ${commitLink}${refs ? `, closes ${refs}` : ''}`;
}

// PyMarkdown (used by Zensical) requires 4-space continuation indentation and blank lines between list items.
function footerPartial({ noteGroups }) {
  return noteGroups
    .map(
      group =>
        `### ${group.title}\n\n${group.notes
          .map(
            note =>
              `* ${note.commit?.scope ? `**${note.commit.scope}:** ` : ''}${note.text
                .trim()
                .replace(/\r?\n[ \t]*(?=\r?\n|$)/g, '\n')
                .replace(/\r?\n(?=[^\r\n])/g, '\n    ')}`
          )
          .join('\n\n')}`
    )
    .join('\n\n');
}

function template(context) {
  const sections = [headerPartial(context)];

  if (context.preamble) {
    sections.push(context.preamble);
  }

  for (const group of context.commitGroups) {
    const commits = group.commits.map(commit => commitPartial(context, commit)).filter(Boolean);
    if (commits.length === 0) {
      continue;
    }
    const list = commits.map(line => `* ${line}`).join('\n');
    sections.push(group.title ? `### ${group.title}\n\n${list}` : list);
  }

  const footer = footerPartial(context);
  if (footer) {
    sections.push(footer);
  }

  return sections.join('\n\n');
}

export default function createPreset() {
  return {
    commits: { merges: false },
    parser: parserOpts,
    writer: {
      groupBy: 'type',
      transform,
      template,
      headerPartial,
      commitPartial,
      footerPartial,
      commitGroupsSort(a, b) {
        return commitGroups.indexOf(a.title) - commitGroups.indexOf(b.title);
      },
      commitsSort: ['scope', 'subject'],
      noteGroupsSort(a, b) {
        return noteTitles.indexOf(a.title) - noteTitles.indexOf(b.title);
      },
      notesSort(a, b) {
        return a.title.localeCompare(b.title);
      }
    }
  };
}
