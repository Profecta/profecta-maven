# 🚨 SECURITY WARNING - API Key Rotation Required

## **CRITICAL: Exposed API Keys Detected**

### **Issue**
The `.env.local` file containing real API keys was found in the project directory. While this file is now in `.gitignore`, the keys may have been previously committed or exposed.

### **Immediate Actions Required**

#### 1. Rotate All API Keys IMMEDIATELY

**OpenAI API Keys:**
- Go to: https://platform.openai.com/api-keys
- Revoke key ending in: `...psmkA`
- Generate new API key
- Update in `.env.local` file

**Anthropic API Keys:**
- Go to: https://console.anthropic.com/settings/keys
- Revoke key ending in: `...fuwAA`
- Generate new API key
- Update in `.env.local` file

**Supabase Keys (3 instances):**
- Main Supabase: `https://zdphffsyqqpgypduhcym.supabase.co`
  - Go to Settings → API → Service Role
  - Rotate service role key
  - Update `SUPABASE_SERVICE_ROLE_KEY`

- Maven Supabase: `https://hsmamhrmbloplqrhjbwz.supabase.co`
  - Go to Settings → API → Service Role
  - Rotate service role key
  - Update `SUPABASE_MAVEN_SERVICE_ROLE_KEY`

#### 2. Remove Exposed Files

```bash
# Remove the exposed .env.local file from git history if committed
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch .env.local" \
  --prune-empty --tag-name-filter cat -- --all

# Force push to remote (WARNING: This rewrites history)
git push origin --force --all
git push origin --force --tags
```

#### 3. Verify .gitignore Protection

```bash
# Verify .env.local is now ignored
git status

# The .env.local file should NOT appear in the list
# If it does, manually remove it:
git rm --cached .env.local
git commit -m "Remove .env.local from tracking"
git push
```

#### 4. Set Up Secret Management

For production deployments, use proper secret management:

**Recommended Services:**
- Vercel: Use Vercel Environment Variables
- Railway: Use Railway Variables
- Netlify: Use Netlify Environment Variables
- AWS: Use AWS Secrets Manager
- Azure: Use Azure Key Vault
- GCP: Use Google Secret Manager

### **Security Best Practices Going Forward**

1. ✅ **Never commit `.env` files** - Already in `.gitignore`
2. ✅ **Use `.env.example`** - Created as template
3. ✅ **Rotate keys regularly** - Set monthly reminder
4. ✅ **Use least privilege** - Only grant necessary permissions
5. ✅ **Monitor usage** - Set up alerts for unusual API activity
6. ✅ **Environment separation** - Different keys for dev/staging/prod

### **Monitoring for Compromised Keys**

Check for unusual activity:

**OpenAI:**
- Monitor usage at: https://platform.openai.com/usage
- Set up billing alerts
- Review API call logs

**Anthropic:**
- Monitor usage at: https://console.anthropic.com/settings/usage
- Set up cost alerts

**Supabase:**
- Check Auth logs for unusual login activity
- Monitor database query patterns
- Review API request logs

### **Next Steps Checklist**

- [ ] Rotate all OpenAI API keys
- [ ] Rotate all Anthropic API keys
- [ ] Rotate all Supabase service role keys
- [ ] Remove .env.local from git history
- [ ] Verify .gitignore is working
- [ ] Set up secret management for production
- [ ] Set up monitoring alerts
- [ ] Schedule monthly key rotation
- [ ] Document secret management process

### **Questions?**

Contact your security team or refer to:
- OpenAI Security: https://platform.openai.com/docs/guides/safety-best-practices
- Anthropic Security: https://www.anthropic.com/security
- Supabase Security: https://supabase.com/docs/guides/platform/security

---

**Date Generated:** December 13, 2025
**Severity:** CRITICAL
**Status:** ACTION REQUIRED
