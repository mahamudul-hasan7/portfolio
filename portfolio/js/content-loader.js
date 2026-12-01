(function () {
  function text(selector, value, root) {
    var el = (root || document).querySelector(selector);
    if (el && value !== undefined && value !== null) el.textContent = value;
  }

  function setTags(host, tags) {
    if (!host) return;
    host.textContent = '';
    String(tags || '').split(',').map(function (tag) {
      return tag.trim();
    }).filter(Boolean).forEach(function (tag) {
      var span = document.createElement('span');
      span.className = host.classList.contains('blog-pg-tags') ? 'blog-pg-tag' : 'badge-tech';
      span.textContent = tag;
      host.appendChild(span);
    });
  }

  function applyProfile(content) {
    if (!content.profile) return;
    text('.hero-content .badge', content.profile.badge);
    var title = document.querySelector('.hero-title');
    if (title) {
      var name = content.profile.name || 'Mahamudul Hasan';
      var headline = String(content.profile.headline || '');
      var nameIndex = headline.indexOf(name);
      title.textContent = '';
      if (nameIndex >= 0) {
        title.appendChild(document.createTextNode(headline.slice(0, nameIndex)));
        var highlight = document.createElement('span');
        highlight.className = 'hero-name-gradient';
        highlight.textContent = name;
        title.appendChild(highlight);
        title.appendChild(document.createTextNode(headline.slice(nameIndex + name.length)));
      } else {
        title.textContent = headline;
      }
      var underline = document.createElement('span');
      underline.className = 'hero-underline';
      title.appendChild(underline);
    }
    text('.hero-content > p', content.profile.summary);
    text('.location-icon', content.profile.location);
    var roleItems = document.querySelectorAll('.location-role span');
    if (roleItems[2]) roleItems[2].textContent = content.profile.institution || '';
    window.PORTFOLIO_TYPEWRITER_PHRASES = content.profile.typewriter || window.PORTFOLIO_TYPEWRITER_PHRASES;
  }

  function applyAbout(content) {
    if (!content.about) return;
    text('.aboutme-label', content.about.label);
    text('.aboutme-title', content.about.title);
    text('.aboutme-desc', content.about.primary);
    text('.aboutme-desc-secondary', content.about.secondary);
    text('.aboutme-quote', content.about.quote ? '"' + content.about.quote + '"' : '');
  }

  function applyProjects(content) {
    var projects = content.projects || [];
    document.querySelectorAll('.project-card, .proj-card-v3').forEach(function (card, index) {
      var project = projects[index];
      if (!project) return;
      text('.project-kicker, .proj-kicker-v3 span:first-child', project.meta, card);
      text('h3, .proj-title-v3', project.title, card);
      text('.project-desc, .proj-desc-v3', project.description, card);
      var status = card.querySelector('.project-card-status, .proj-live-indicator, .proj-arch-indicator');
      if (status && project.status) status.textContent = project.status;
      setTags(card.querySelector('.tech-badges, .proj-tech-stack'), project.tech);
      var live = card.querySelector('.project-link-live, .pbtn-primary');
      if (live && live.tagName === 'A') {
        if (project.liveUrl) {
          live.href = project.liveUrl;
          live.hidden = false;
        } else {
          live.hidden = true;
        }
      }
      var code = card.querySelector('.project-link-code, .pbtn-secondary');
      if (code && project.codeUrl) code.href = project.codeUrl;
    });
  }

  function applyBlogs(content) {
    var blogs = content.blogs || [];
    document.querySelectorAll('.blog-card').forEach(function (card, index) {
      var blog = blogs[index];
      if (!blog) return;
      var dateEl = card.querySelector('.blog-meta-date');
      if (dateEl) {
        dateEl.textContent = blog.date || '';
      } else {
        text('.blog-meta', [blog.date, blog.readTime].filter(Boolean).join(' · '), card);
      }
      var readTimeEl = card.querySelector('.blog-card-readtime');
      if (readTimeEl && blog.readTime) readTimeEl.textContent = String(blog.readTime).toUpperCase();
      text('h3', blog.title, card);
      text('.project-desc', blog.description, card);
      setTags(card.querySelector('.tech-badges'), blog.tags);
    });

    document.querySelectorAll('.blog-pg-card').forEach(function (card, index) {
      var blog = blogs[index];
      if (!blog) return;
      text('.blog-pg-date', String(blog.date || '').toUpperCase() + (blog.readTime ? ' · ' + String(blog.readTime).toUpperCase() : ''), card);
      text('.blog-pg-title', blog.title, card);
      text('.blog-pg-desc', blog.description, card);
      var footerTags = card.querySelector('.blog-pg-footer .blog-pg-tags');
      setTags(footerTags, blog.tags);
      text('.blog-pg-readtime', blog.readTime, card);
    });
  }

  function applySkills(content) {
    var skills = content.skills || [];
    document.querySelectorAll('.skill-chip-card').forEach(function (card, index) {
      var skill = skills[index];
      if (!skill) return;
      text('.skill-chip-title', skill.name, card);
      text('.skill-chip-sub', skill.focus, card);
    });
  }

  function applyJourney(content) {
    var journey = content.journey || [];
    document.querySelectorAll('.timeline-item').forEach(function (item, index) {
      var step = journey[index];
      if (!step) return;
      text('.timeline-year', step.year, item);
      text('h3', step.title, item);
      text('p', step.description, item);
    });
  }

  function applyResume(content) {
    if (!document.querySelector('.resume-page') || !content.resume) return;
    text('.resume-header h1', content.resume.name || (content.profile && content.profile.name));
    text('.resume-header .subtitle', content.resume.subtitle);
    var contact = document.querySelector('.resume-header .resume-contact');
    if (contact) {
      contact.querySelector('span:first-child').textContent = content.resume.location || '';
    }
    var education = content.resume.education || [];
    document.querySelectorAll('.education-section .resume-item').forEach(function (item, index) {
      var edu = education[index];
      if (!edu) return;
      text('h3', edu.title, item);
      var meta = item.querySelector('.meta');
      if (meta) {
        meta.textContent = '';
        var school = document.createElement('span');
        school.textContent = edu.school || '';
        var period = document.createElement('span');
        period.textContent = edu.period || '';
        meta.appendChild(school);
        meta.appendChild(period);
      }
      var detail = item.querySelector('p:not(.meta)');
      if (detail) detail.textContent = edu.details || '';
    });
  }

  function applyContent(content) {
    window.PORTFOLIO_CONTENT = content;
    applyProfile(content);
    applyAbout(content);
    applyProjects(content);
    applyBlogs(content);
    applySkills(content);
    applyJourney(content);
    applyResume(content);
  }

  fetch('data/content.json', { cache: 'no-cache' })
    .then(function (response) { return response.ok ? response.json() : null; })
    .then(function (content) {
      if (content) applyContent(content);
    })
    .catch(function () {});
})();
