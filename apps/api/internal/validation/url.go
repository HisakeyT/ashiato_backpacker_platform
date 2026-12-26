package validation

import "net/url"

// IsHTTPURLは認証情報を含まないHTTP(S)の絶対URLかを判定する。
// ドメインの用途やリンク先の実在性は検証しない。
func IsHTTPURL(value string) bool {
	u, err := url.Parse(value)
	return err == nil && (u.Scheme == "https" || u.Scheme == "http") && u.Host != "" && u.User == nil
}
