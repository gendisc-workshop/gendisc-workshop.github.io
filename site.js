/* Progressive enhancement: all scientific content and navigation are static. */
(() => {
  const config = window.GENDISC_CONFIG || {};
  const isHttpsUrl = (value) => {
    try { return new URL(value).protocol === "https:"; }
    catch { return false; }
  };

  if (isHttpsUrl(config.slackInviteUrl)) {
    document.querySelectorAll("[data-slack-link]").forEach((link) => {
      link.href = config.slackInviteUrl;
    });
  }

  if (isHttpsUrl(config.openReviewSubmissionUrl)) {
    document.querySelectorAll("[data-submission-link]").forEach((link) => {
      link.href = config.openReviewSubmissionUrl;
      link.hidden = false;
    });
    document.querySelectorAll("[data-submission-pending]").forEach((item) => { item.hidden = true; });
    document.querySelectorAll("[data-submission-open]").forEach((item) => { item.hidden = false; });
  }
})();
